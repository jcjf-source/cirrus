// Evensong, after concept-art/bosses/evensong_option_b_shattered_unison.jpg. She is sculpted to the painting, pixel for pixel, and then
// the painting itself is laid over her (tools/evensong.py cuts it out): three cracked faces, a raised arm, four wings, a gown in rags.
// The cherubs that hide the rest of her are flown by js/boss_choir.js. There is one voice more, for the very end.
//   python tools/evensong.py && node tools/boss_choir.mjs
import fs from 'fs';
import { sculpt, meshPart, sphere, ell, cap, tor, field, solid } from './sculpt.mjs';
import { Raw, add, cross, mix as blend, rgb, shade, sub, unit } from './raw.mjs';
import { SHEET, wing } from './wings.mjs';

const { hypot, max, min, abs, sin, cos, atan2, sqrt, PI } = Math,
  TAU = PI * 2,
  SIDES = [1, -1];
const mix = (a, b, t) => a + (b - a) * t,
  sat = (v) => max(0, min(1, v)),
  smooth = (a, b, v) => ((v = sat((v - a) / (b - a))), v * v * (3 - 2 * v)),
  // straight lines through [[x, y], ...], rounded a little by whoever samples them
  curve = (P) => (x) => {
    if (x <= P[0][0]) return P[0][1];
    for (let i = 1; i < P.length; i++)
      if (x <= P[i][0]) {
        const [a, b] = [P[i - 1], P[i]],
          m = (j) => { const [p, q] = [P[max(0, j - 1)], P[min(P.length - 1, j + 1)]]; return ((q[1] - p[1]) / (q[0] - p[0])) * (b[0] - a[0]); }, // prettier-ignore
          t = (x - a[0]) / (b[0] - a[0]),
          t2 = t * t,
          t3 = t2 * t;
        return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * m(i - 1) + (3 * t2 - 2 * t3) * b[1] + (t3 - t2) * m(i);
      }
    return P[P.length - 1][1];
  },
  // a smooth line through points, n pieces long
  spline = (P, n) =>
    Array.from({ length: n + 1 }, (_, k) => {
      const q = (k / n) * (P.length - 1),
        i = min(P.length - 2, q | 0),
        f = q - i,
        g = (j) => P[max(0, min(P.length - 1, j))];
      return P[0].map((_, c) => {
        const [a, b, d, e] = [g(i - 1)[c], g(i)[c], g(i + 1)[c], g(i + 2)[c]];
        return b + 0.5 * f * (d - a + f * (2 * a - 5 * b + 4 * d - e + f * (3 * (b - d) + e - a)));
      });
    });

// bones, in the order js/boss_choir.js builds them. Left and right are the viewer's
const B = {
  root: 0, chest: 1, hem: 2, wing: [[3, 4], [5, 6]], tip: [[7, 8], [9, 10]], fore: 11, hand: 12, finger: 13,
  calm: 14, calmJaw: 15, shard: [16, 17, 18, 19], laugh: 20, laughJaw: 21, weep: 22, weepJaw: 23, wax: 24, neck: [25, 26, 27],
}; // prettier-ignore

/* ---------- the painting ---------- */
const { w: W, h: H } = Object.assign(SHEET, { w: 1536, h: 2048, x: 1166 }),
  PIC = fs.readFileSync(new URL('./evensong.rgb', import.meta.url)),
  // as in evensong.py
  BOX = {
    calm: [485, 70, 669, 302, 0, 0, 552, 696],
    laugh: [283, 150, 470, 362, 556, 0, 561, 636],
    weep: [585, 155, 860, 485, 0, 700, 688, 825],
    arm: [205, 370, 447, 590, 692, 700, 474, 431],
    leg: [605, 735, 715, 864, 692, 1135, 286, 335],
  },
  RAGS = [4, 1534, 680, 507],
  WAX = [696, 1478, 466, 562],
  LACE = [1175, 1474, 352, 352],
  spot = (b, px, py) => { const [l, t, r, d, x, y, w, h] = BOX[b]; return [(x + ((px - l) / (r - l)) * w) / W, (y + ((py - t) / (d - t)) * h) / H]; }, // prettier-ignore
  within = (b, px, py) => { const [l, t, r, d] = BOX[b]; return px > l + 1 && py > t + 1 && px < r - 1 && py < d - 1; }, // prettier-ignore
  patch = ([x, y, w, h], u, v) => [(x + sat(u) * w) / W, (y + sat(v) * h) / H],
  look = (u, v) => { const o = (min(H - 1, max(0, (v * H) | 0)) * W + min(W - 1, max(0, (u * W) | 0))) * 3; return [PIC[o], PIC[o + 1], PIC[o + 2]].map((q) => (q / 255) ** 2.2); }; // prettier-ignore
// a hundred and sixty of its pixels are a metre, and her feet are below its lower edge
const SCALE = 160,
  world = (px, py, z = 0) => [(px - 577) / SCALE, (1040 - py) / SCALE, z],
  pixel = (x, y) => [577 + x * SCALE, 1040 - y * SCALE];
const IVORY = 0xddd6ca,
  GILT = [0x6b4a1e, 0xb98a3e],
  gold = (u, q) => blend(...GILT, 0.5 + 0.5 * (q?.[1] ?? 0));

// Every vertex carries t: a place on the sheet, how much of the painting shows there, and how much of the repeating porcelain
const isIvory = (m, i) => (m.m[i + 2] < 0.5 && m.c[i] > 0.12 && (m.c[i] - m.c[i + 2]) / m.c[i] < 0.4 ? 1 : 0),
  bare = (m) => {
    m.t = [];
    for (let i = 0; i < m.p.length; i += 3) m.t.push(0, 0, 0, isIvory(m, i));
    return m;
  };
// to(x, y, z, n) says where the painter saw a point: [px, py, how squarely it faced them]
function lay(m, box, to, { lo = 0.12, hi = 0.42, where = () => 1, keep = false } = {}) {
  m.t = [];
  for (let i = 0; i < m.p.length; i += 3) {
    const p = m.p.slice(i, i + 3),
      [px, py, f] = to(p, m.n.slice(i, i + 3)),
      w = within(box, px, py) ? smooth(lo, hi, f) * where(p, px, py) : 0,
      [u, v] = spot(box, px, py),
      ivory = isIvory(m, i);
    if (w > 0 && !keep) look(u, v).forEach((q, a) => (m.c[i + a] = mix(m.c[i + a], q, w)));
    m.t.push(sat(u), sat(v), w, ivory);
  }
  return m;
}
const join = (list) => {
  const M = { p: [], n: [], c: [], m: [], j: [], w: [], i: [], t: [] };
  for (const m of list) {
    const base = M.p.length / 3;
    for (const k of 'pncmjwt') for (const v of m[k]) M[k].push(v);
    for (const v of m.i) M.i.push(v + base);
  }
  return M;
};
const move = (m, o) => { for (let i = 0; i < m.p.length; i++) m.p[i] += o[i % 3]; return m; }; // prettier-ignore
const make = (o, all) => meshPart({ ao: 0.4, ...o }, all ?? solid(o.prims));

/* ---------- shapes ---------- */
// a body turned on an oval lathe: half width, depth in front and depth behind at every height
const loft = (w, f, b, y0, y1, e = 2) => (x, y, z) => {
  const Y = max(y0, min(y1, y)),
    a = w(Y),
    d = z > 0 ? f(Y) : b(Y),
    q = (abs(x / a) ** e + abs(z / d) ** e) ** (1 / e);
  return max((q - 1) * min(a, d) * 0.85, y0 - y, y - y1);
};
// distance to an outline
const poly = (P) => (x, y) => {
  let d = 1e9,
    inside = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [ax, ay] = P[i],
      [bx, by] = P[j],
      ex = bx - ax,
      ey = by - ay,
      t = sat(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey));
    d = min(d, hypot(x - ax - ex * t, y - ay - ey * t));
    if (ay > y !== by > y && x < (ex * (y - ay)) / ey + ax) inside = !inside;
  }
  return inside ? -d : d;
};
const round = (P, n = 6) => spline([...P, P[0]], P.length * n).slice(0, -1);
// an almond between two corners, up and down from the line that joins them
const almond = ([ax, ay], [bx, by], up, dn, n = 9) => {
  const at = (t, k) => { const h = k * sin(PI * t) ** 0.8, l = hypot(bx - ax, by - ay); return [mix(ax, bx, t) + ((by - ay) / l) * h, mix(ay, by, t) - ((bx - ax) / l) * h]; }; // prettier-ignore
  return [...Array.from({ length: n }, (_, i) => at(i / n, up)), ...Array.from({ length: n }, (_, i) => at(1 - i / n, -dn))];
};
// A sheet of cloth or wax: P(u, v), u 0..1 down it and v 0..1 across. One skin, seen from both sides
function sheet({ n = 12, m = 6, P, uv, bone, worn = 1, color = 0x2a2626, out = [0, 0, 1] }) {
  const M = { p: [], n: [], c: [], m: [], j: [], w: [], i: [], t: [] },
    E = 2e-3;
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= m; j++) {
      const [u, v] = [i / n, j / m],
        [a, b] = [min(1 - E, max(E, u)), min(1 - E, max(E, v))],
        p = P(u, v);
      let N = unit(cross(sub(P(a, b + E), P(a, b - E)), sub(P(a + E, b), P(a - E, b))));
      const o = typeof out === 'function' ? out(p) : out;
      if (N[0] * o[0] + N[1] * o[1] + N[2] * o[2] < 0) N = N.map((k) => -k);
      const [s, t] = uv(u, v, p),
        k = typeof worn === 'function' ? worn(u, v, p) : worn,
        q = k ? look(s, t) : rgb(typeof color === 'function' ? color(u, v) : color),
        bn = typeof bone === 'function' ? bone(u, v, p) : [[bone, 1]];
      M.p.push(...p);
      M.n.push(...N);
      M.c.push(...q);
      M.m.push(0, 0, 0);
      M.t.push(s, t, k, 0);
      for (let a = 0; a < 4; a++) {
        M.j.push(bn[a]?.[0] ?? 0);
        M.w.push(bn[a]?.[1] ?? 0);
      }
    }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const a = i * (m + 1) + j,
        b = a + m + 1,
        q = [a, a + 1, b + 1, b],
        P3 = q.map((k) => M.p.slice(k * 3, k * 3 + 3)),
        f = cross(sub(P3[1], P3[0]), sub(P3[3], P3[0])),
        s = f[0] * M.n[a * 3] + f[1] * M.n[a * 3 + 1] + f[2] * M.n[a * 3 + 2];
      M.i.push(...(s > 0 ? [q[0], q[1], q[2], q[0], q[2], q[3]] : [q[0], q[2], q[1], q[0], q[3], q[2]]));
    }
  return M;
}
// Cuts a finished mesh along f(vertex) = 0. What lies below it goes to another bone: until that moves there is no seam to see
function part(m, f, bone) {
  const D = [],
    N = { p: 3, n: 3, c: 3, m: 3, t: 4, j: 4, w: 4 },
    o = { p: [], n: [], c: [], m: [], j: [], w: [], i: [], t: [] },
    at = new Map(),
    get = (v) => Object.fromEntries(Object.entries(N).map(([k, n]) => [k, m[k].slice(v * n, v * n + n)]));
  for (let v = 0; v < m.p.length / 3; v++) D.push(f(v));
  const put = (id, make, low) => {
    id += low ? '-' : '+';
    if (!at.has(id)) {
      const q = make();
      for (const k in N) o[k].push(...(low && k === 'j' ? [bone, 0, 0, 0] : low && k === 'w' ? [1, 0, 0, 0] : q[k]));
      at.set(id, at.size);
    }
    return at.get(id);
  };
  for (let t = 0; t < m.i.length; t += 3) {
    const V = m.i.slice(t, t + 3);
    for (const low of [false, true]) {
      const out = [],
        s = low ? -1 : 1;
      V.forEach((a, k) => {
        const b = V[(k + 1) % 3];
        if (D[a] * s >= 0) out.push(put('' + a, () => get(a), low));
        if (D[a] * D[b] < 0) {
          const [l, h] = a < b ? [a, b] : [b, a],
            g = D[l] / (D[l] - D[h]);
          out.push(put(l + '_' + h, () => { const [x, y] = [get(l), get(h)], q = {}; for (const c in N) q[c] = c === 'j' || c === 'w' ? x[c] : x[c].map((e, i) => mix(e, y[c][i], g)); return q; }, low)); // prettier-ignore
        }
      });
      for (let k = 2; k < out.length; k++) o.i.push(out[0], out[k - 1], out[k]);
    }
  }
  return o;
}

/* ---------- a head ---------- */
// It is sculpted looking straight ahead, about its own middle. The painter saw it from the side and tilted: mid is where its middle lies
// in the painting, turn how far it looks to the viewer's right, tilt how far it leans to the viewer's left
function head({ box, mid, turn, tilt, z = 0, skull, bone }) {
  const [ct, st, cr, sr] = [cos(turn), sin(turn), cos(tilt), sin(tilt)],
    H = { box, bone, turn, tilt, at: world(...mid, z), skull };
  H.px = (x, y, z) => { const X = x * ct + z * st; return [mid[0] + (X * cr - y * sr) * SCALE, mid[1] - (X * sr + y * cr) * SCALE]; }; // prettier-ignore
  H.to = ([x, y, z], [nx, , nz]) => [...H.px(x, y, z), nz * ct - nx * st];
  // from the painting back onto the skull (lift metres above it), as a place in the head
  H.on = ([px, py], lift = 0, D = skull) => {
    const a = (px - mid[0]) / SCALE,
      b = (mid[1] - py) / SCALE,
      X = a * cr + b * sr,
      y = -a * sr + b * cr,
      back = (Z) => [X * ct - Z * st, y, X * st + Z * ct];
    let Z = 1.2;
    for (let i = 0; i < 70; i++) Z = max(0.02, Z - max(-0.02, D(...back(Z)) - lift) * 0.8); // past the edge of the face there is nothing to find
    return back(Z);
  };
  // the same, at a depth you name
  H.off = ([px, py], Z) => {
    const a = (px - mid[0]) / SCALE,
      b = (mid[1] - py) / SCALE,
      X = a * cr + b * sr;
    return [X * ct - Z * st, -a * sr + b * cr, X * st + Z * ct];
  };
  H.shape = (P) => { const f = poly(P); return (x, y, z) => f(...H.px(x, y, z)) / SCALE; }; // prettier-ignore
  return H;
}
const LINE = (H, pts, r0, r1, o, lift = 0.006) => pts.slice(1).map((q, i) => cap(H.on(pts[i], lift), H.on(q, lift), mix(r0, r1, i / (pts.length - 1)), mix(r0, r1, (i + 1) / (pts.length - 1)), { k: 0.025, ...o })); // prettier-ignore
// the mask: whole, hollow, open at the back, with holes where the painter saw dark
function mask(H, { prims, holes, cell = 0.0085, tris = 5200, jaw, jawBone, shards = [] }) {
  const holed = holes.map((P) => H.shape(P)),
    skin = solid(prims),
    pierce = (x, y, z) => (z > 0.05 ? min(...holed.map((f) => f(x, y, z))) : 1);
  let m = make({
    cell, tris, span: 0.8, ao: 0.18, reach: 0.004, soft: 0.01,
    prims: [
      ...prims,
      field((x, y, z) => skin(x, y, z) + 0.035, [0, 1], { sub: true }),
      field((x, y, z) => z + 0.03, [0, 1], { sub: true }),
      field(pierce, [0, 1], { sub: true, k: 0.008 }),
    ],
  }); // prettier-ignore
  for (let i = 0; i < m.j.length; i += 4) m.j[i] = H.bone;
  lay(m, H.box, H.to, { lo: -0.05, hi: 0.3 });
  for (let i = 0, v = 0; i < m.p.length; i += 3, v += 4) {
    // inside it, and in the thickness of its holes, it is dark and still warm
    const p = m.p.slice(i, i + 3),
      k = smooth(-0.006, -0.022, skin(...p));
    m.t[v + 2] *= 1 - k;
    m.t[v + 3] *= 1 - k;
    rgb(0x1a0c08).forEach((q, a) => (m.c[i + a] = mix(m.c[i + a], q, k)));
  }
  const cut = (P, bone) => { const f = H.shape(P); m = part(m, (v) => f(...m.p.slice(v * 3, v * 3 + 3)), bone); }; // prettier-ignore
  shards.forEach((P, i) => cut(P, B.shard[i]));
  cut(jaw, jawBone);
  return m;
}
const depth = curve([[-0.6, 0.2], [-0.56, 0.3], [-0.48, 0.355], [-0.36, 0.36], [-0.15, 0.375], [0, 0.38], [0.15, 0.395], [0.3, 0.385], [0.45, 0.33], [0.6, 0.18], [0.68, 0.05]]), // prettier-ignore
  porc = { color: [0xd4ccc0, 0xe8e2d6] };
const strand = (R, H, P, r, col, n = 14, k = 6, bone = H.bone) => {
  // a lock of hair or a string, through [px, py, depth]
  const pts = spline(P.map(([x, y, z]) => H.off([x, y], z)), n); // prettier-ignore
  R.tube(pts, pts.map((_, i) => (typeof r === 'function' ? r(i / n) : r * (1 - 0.85 * (i / n) ** 2.5))), k, col, bone); // prettier-ignore
};

/* ---------- the calm one, in the middle ---------- */
const cw = curve([[-0.585, 0.03], [-0.56, 0.12], [-0.5, 0.2], [-0.42, 0.265], [-0.31, 0.322], [-0.15, 0.37], [0, 0.39], [0.1, 0.392], [0.25, 0.372], [0.4, 0.32], [0.52, 0.25], [0.62, 0.13], [0.68, 0.03]]), // prettier-ignore
  cSkull = loft(cw, depth, (y) => 0.36 * sqrt(max(0.01, 1 - (y / 0.7) ** 2)), -0.585, 0.68, 2.1),
  C = head({ box: 'calm', mid: [577, 200], turn: 0, tilt: 0, skull: cSkull, bone: B.calm }),
  cEye = [[[529.5, 187.5], [560.8, 190.5]], [[592.5, 190.5], [625, 187.5]]].map(([a, b]) => almond(a, b, 9, 5)),
  cMouth = round([[557, 247], [566, 244], [577, 245.5], [588, 244], [598, 247], [591, 254], [577, 256.5], [564, 254]], 3); // prettier-ignore
const calm = () => {
  const o = (px, py, l = 0) => C.on([px, py], l),
    face = [
      field(cSkull, [-0.58, 0.6], porc),
      ...SIDES.flatMap((s) => [
        ell(0.12, 0.075, 0.075, { p: add(o(577 + s * 32, 187), [0, 0, 0.045]), sub: true, k: 0.09 }), // the hollow of the eye
        ell(0.098, 0.052, 0.05, { p: add(o(577 + s * 32, 187), [0, 0, -0.045]), ...porc, k: 0.03 }), // the lid
        ell(0.1, 0.09, 0.05, { p: add(o(577 + s * 37, 226), [0, 0, -0.02]), ...porc, k: 0.1 }), // cheek
        ell(0.036, 0.03, 0.036, { p: add(o(577 + s * 9.5, 220.5), [0, 0, 0.035]), ...porc, k: 0.022 }), // wing of the nose
        ell(0.13, 0.03, 0.03, { p: o(577 + s * 30, 166, -0.008), r: [0, 0, -s * 0.12], ...porc, k: 0.05 }), // brow
      ]),
      cap(o(576.5, 180, -0.02), o(576, 216, 0.06), 0.03, 0.042, { ...porc, k: 0.045 }),
      ...LINE(C, [[555, 247], [566, 240.5], [577, 242.5], [588, 240.5], [600, 247]], 0.022, 0.022, porc, 0.008), // upper lip
      ...LINE(C, [[557, 250], [566, 258.5], [577, 261], [588, 258.5], [598, 250]], 0.024, 0.024, porc, 0.006), // lower lip
      ell(0.1, 0.065, 0.05, { p: o(577, 281, -0.015), ...porc, k: 0.06 }),
    ]; // prettier-ignore
  const m = mask(C, {
    prims: face,
    holes: [...cEye, cMouth],
    jaw: [[480, 226], [520, 237], [548, 247.5], [577, 249], [606, 247.5], [634, 237], [674, 226], [674, 320], [480, 320]],
    jawBone: B.calmJaw,
    // along the cracks that are painted: the crown, her two temples, one cheek
    shards: [
      [[500, 60], [540, 107], [553, 126], [566, 146], [590, 137], [604, 122], [616, 106], [650, 60]],
      [[500, 60], [540, 107], [553, 126], [566, 146], [546, 173], [545, 188], [528, 187], [480, 200]],
      [[480, 200], [528, 187], [545, 188], [542, 194], [539, 214], [531, 222], [534, 250], [537, 268], [548, 330], [480, 330]],
      [[650, 60], [616, 106], [604, 122], [590, 137], [601, 163], [609, 173], [609, 196], [612, 212], [622, 222], [619, 250], [613, 265], [604, 330], [690, 330]],
    ],
  }); // prettier-ignore
  // her hair, drawn back from a parting. Everything outside the line of her face
  const FACE = [[577, 112], [560, 125], [545, 136], [532, 145], [524, 158], [518, 176], [515, 200], [518, 226], [526, 250], [540, 330], [614, 330], [628, 250], [636, 226], [639, 200], [636, 176], [630, 158], [622, 145], [609, 136], [594, 125]], // prettier-ignore
    open = C.shape(FACE),
    dark = [0x1a1512, 0x3a302b],
    hair = make({ cell: 0.0125, tris: 2600, span: 0.85, ao: 0.2, prims: [
      field((x, y, z) => { const X = abs(x), a = atan2(x, z + 0.05); return max(loft((y) => cw(max(-0.2, y)) + 0.035, (y) => depth(max(-0.1, y)) + 0.03, (y) => 0.43 * sqrt(max(0.02, 1 - ((y - 0.05) / 0.72) ** 2)), -0.42, 0.74, 2)(x, y, z) - 0.006 * sin(a * 40 + 6 * X), -0.38 - y); }, [-0.4, 0.7], { color: dark, bone: B.calm }),
      field((x, y, z) => max(open(x, y, z), 0.0 - z), [0, 1], { sub: true, k: 0.01 }),
    ] }); // prettier-ignore
  lay(hair, 'calm', C.to, { lo: 0.15, hi: 0.5, where: (p) => (p[2] > 0.02 ? 1 : 0) });
  // the braid she wears for a crown: three strands that really cross
  const R = new Raw(false),
    N = 108;
  for (let k = 0; k < 3; k++) {
    const pts = [],
      rad = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N,
        a = mix(-2.12, 2.12, t),
        q = t * 13.5 * PI + (k * TAU) / 3,
        r = 0.088 * (0.72 + 0.28 * sin(PI * t) ** 0.6),
        out = 0.62 * r * sin(q),
        dep = 0.5 * r * sin(2 * q);
      pts.push([sin(a) * (0.485 + out), 0.115 + cos(a) * (0.575 + out), 0.1 + dep - 0.1 * (1 - cos(a)) * 0.5]);
      rad.push(r * 0.62);
    }
    R.tube(pts, rad, 7, (u, q) => shade(blend(0x12251f, 0x4f7a62, 0.45 + 0.45 * q[1] + 0.12 * sin(u * 160)), 1), B.calm);
  }
  const braid = lay(R.mesh, 'calm', C.to, { lo: 0.05, hi: 0.5, keep: true, where: (p, px, py) => 0.85 * smooth(0.0, 0.05, p[2]) });
  const G = new Raw(false);
  G.metal = 1;
  for (const s of SIDES) {
    const at = (x, y, z = 0.12) => [s * x, y, z];
    for (const [tip, orn, end] of [[[0.643, 0.7375], [0.56, 0.67], [0.36, 0.5]], [[0.79, 0.49], [0.7, 0.4625], [0.43, 0.37]], [[0.77, 0.195], [0.7, 0.21], [0.46, 0.24]]]) {
      const d = unit([tip[0] - end[0], tip[1] - end[1], 0]),
        o = add([orn[0], orn[1], 0], d, 0);
      G.tube([at(...end), at(...orn)], [0.0095, 0.012], 6, gold, B.calm);
      G.ray(at(...orn), at(...tip), 0.015, 0.015, [0, 0, 1], ...GILT, B.calm, 0.3);
      // a pierced knob with a collar on either side
      for (const [u, r] of [[-0.05, 0.017], [0, 0.028], [0.042, 0.015]]) {
        const c = [o[0] + d[0] * u, o[1] + d[1] * u];
        G.tube([-1, -0.6, 0, 0.6, 1].map((q) => at(c[0] + d[0] * q * r * 0.8, c[1] + d[1] * q * r * 0.8)), [0.2, 0.8, 1, 0.8, 0.2].map((q) => q * r), 8, gold, B.calm);
      }
      G.hoop((a, r, h) => at(orn[0] + d[0] * cos(a) * r - d[1] * sin(a) * r, orn[1] + d[1] * cos(a) * r + d[0] * sin(a) * r, 0.12 + h), 0.02, 0.031, 0.014, 12, () => blend(...GILT, 0.3), B.calm, { bevel: 0 });
    }
    // strings of beads, each with a tassel of red silk
    for (const [x, y0, beads, y1, y2] of [[0.655, 0.19, [0.016, -0.045], -0.07, -0.43], [0.434, -0.04, [-0.12, -0.2, -0.27], -0.3, -0.67]]) {
      G.metal = 1;
      G.links(at(x, y0), at(x, y1), 0, 0.009, 0x7a2a22, 0xb98a3e, B.calm, 0.03);
      for (const b of beads) G.tube([0.03, 0.018, 0, -0.018, -0.03].map((h) => at(x, b + h)), [0.008, 0.022, 0.03, 0.022, 0.008], 8, gold, B.calm);
      G.tube([y1 + 0.03, y1 + 0.02, y1, y1 - 0.02].map((h) => at(x, h)), [0.006, 0.02, 0.03, 0.026], 8, gold, B.calm);
      G.metal = 0;
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4, r = i ? 0.024 : 0;
        const l = y2 + 0.05 * sin(i * 5.1) ** 2;
        G.tube([0, 0.4, 0.8, 1].map((t) => at(x + sin(a) * r * (0.75 + 0.75 * t), mix(y1 - 0.01, l, t), 0.12 + cos(a) * r * (0.75 + 0.75 * t))), [0.012, 0.0125, 0.011, 0.002], 4, (u, q) => shade(blend(0x3d0f16, 0x9a3440, 0.45 + 0.4 * q[1] + 0.25 * sin(i * 3)), 1), B.calm);
      }
    }
  } // prettier-ignore
  return [m, hair, braid, bare(G.mesh)];
};

/* ---------- the one that laughs ---------- */
const lw = curve([[-0.515, 0.03], [-0.49, 0.11], [-0.43, 0.18], [-0.33, 0.245], [-0.2, 0.3], [-0.05, 0.34], [0.08, 0.352], [0.25, 0.335], [0.4, 0.285], [0.52, 0.2], [0.6, 0.05]]), // prettier-ignore
  lSkull = loft(lw, (y) => depth(y * 1.12) * 0.95, (y) => 0.34 * sqrt(max(0.01, 1 - (y / 0.62) ** 2)), -0.515, 0.6, 2.1),
  L = head({ box: 'laugh', mid: [363, 271.4], turn: -0.245, tilt: 0.235, z: 0.12, skull: lSkull, bone: B.laugh }),
  lEye = [almond([321.7, 266], [346.4, 259.7], 9.5, -1.5), almond([373, 251.4], [402, 240.8], 10, -1.5)],
  lMouth = round([[345, 301.5], [354, 304], [365, 305.5], [377, 303.5], [388, 297.5], [398.5, 285.5], [396.5, 298], [391, 313], [382, 322], [372, 323], [360, 316], [351, 308]], 3); // prettier-ignore
const laugh = () => {
  const o = (px, py, l = 0) => L.on([px, py], l),
    face = [
      field(lSkull, [-0.5, 0.5], porc),
      ell(0.1, 0.07, 0.07, { p: add(o(334, 258), [0, 0, 0.045]), sub: true, k: 0.08 }),
      ell(0.1, 0.07, 0.07, { p: add(o(387, 243), [0, 0, 0.045]), sub: true, k: 0.08 }),
      ell(0.085, 0.05, 0.045, { p: add(o(334, 259), [0, 0, -0.035]), ...porc, k: 0.03 }),
      ell(0.09, 0.05, 0.045, { p: add(o(387, 244), [0, 0, -0.035]), ...porc, k: 0.03 }),
      ell(0.085, 0.085, 0.075, { p: o(333, 281, -0.03), ...porc, k: 0.06 }), // cheeks, pushed up by the smile
      ell(0.13, 0.1, 0.085, { p: o(400, 265, -0.03), ...porc, k: 0.07 }),
      cap(o(359, 243, -0.02), o(362.5, 277, 0.055), 0.03, 0.044, { ...porc, k: 0.045 }),
      ell(0.036, 0.028, 0.034, { p: o(353.5, 285, 0.018), ...porc, k: 0.02 }),
      ell(0.038, 0.03, 0.036, { p: o(371.5, 279.5, 0.02), ...porc, k: 0.02 }),
      ...LINE(L, [[343, 300], [355, 299], [366, 299], [380, 295], [390, 290], [400, 283]], 0.017, 0.017, porc, 0.01),
      ...LINE(L, [[345, 304], [355, 317], [367, 326], [380, 327.5], [391, 318], [398, 300], [400, 288]], 0.02, 0.017, porc, 0.006),
      ell(0.085, 0.05, 0.045, { p: o(381, 340, -0.012), ...porc, k: 0.05 }),
      ...LINE(L, [[325, 236], [334, 234], [343, 239]], 0.016, 0.012, porc, 0.0),
      ...LINE(L, [[363, 230], [374, 220], [384, 217], [396, 220]], 0.016, 0.01, porc, 0.0),
    ]; // prettier-ignore
  const m = mask(L, {
    prims: face,
    holes: [...lEye, lMouth],
    jaw: [[290, 270], [318, 286], [343, 301.5], [365, 306], [385, 300], [400, 284], [420, 268], [460, 240], [470, 380], [290, 380]],
    jawBone: B.laughJaw,
  }); // prettier-ignore
  const FACE = [[344, 191.5], [333, 199], [322, 212], [315, 226], [313, 245], [318, 268], [326, 292], [340, 330], [380, 372], [420, 330], [434, 290], [434, 262], [427, 240], [414, 220], [396, 203], [372, 194]], // prettier-ignore
    open = L.shape(FACE),
    pink = [0x55282a, 0xa8625e],
    bun = (c, r) => (x, y, z) => { const d = hypot(x - c[0], y - c[1], z - c[2]), a = atan2(y - c[1], x - c[0]); return (d - r - 0.055 * r * cos(a * 5 + (d + z) * 9)) * 0.75; }, // prettier-ignore
    b1 = L.off([440, 196], 0.03),
    b2 = L.off([299, 223], 0.0),
    hair = make({ cell: 0.0115, tris: 3000, span: 0.85, ao: 0.35, prims: [
      field((x, y, z) => { const a = atan2(x, z + 0.05); return loft((y) => lw(max(-0.05, y * 0.94)) + 0.075, (y) => depth(max(-0.1, y)) + 0.012, (y) => 0.4 * sqrt(max(0.02, 1 - ((y - 0.03) / 0.65) ** 2)), -0.08 - 0.2 * smooth(-0.12, -0.28, z), 0.665, 2)(x, y, z) - 0.007 * sin(a * 24 + 9 * y); }, [-0.3, 0.6], { color: pink, bone: B.laugh }),
      field((x, y, z) => max(open(x, y, z), -0.02 - z), [0, 1], { sub: true, k: 0.012 }),
      cap([0.26, 0.36, 0.02], [b1[0] - 0.08, b1[1], b1[2]], 0.16, 0.07, { color: pink, bone: B.laugh, k: 0.06 }),
      cap([-0.2, 0.32, -0.02], b2, 0.14, 0.1, { color: pink, bone: B.laugh, k: 0.06 }),
      cap([0.3, 0.12, 0.04], [0.32, -0.06, 0.05], 0.08, 0.03, { color: pink, bone: B.laugh, k: 0.06 }),
      field(bun(b1, 0.178), [b1[1] - 0.2, b1[1] + 0.2], { color: pink, bone: B.laugh, k: 0.03 }),
      field(bun(b2, 0.155), [b2[1] - 0.18, b2[1] + 0.18], { color: pink, bone: B.laugh, k: 0.03 }),
    ] }); // prettier-ignore
  lay(hair, 'laugh', L.to, { lo: 0.12, hi: 0.5, keep: true, where: (p, px, py) => (p[2] > -0.12 && py < 250 ? 1 : 0) });
  // what has come loose from the buns
  const R = new Raw(false),
    tone = (u, q) => blend(0x55282a, 0xac6a66, 0.45 + 0.5 * q[1]);
  for (const [P, r] of [
    [[[416, 218, 0.1], [429, 262, 0.17], [445, 280, 0.14], [457, 290, 0.12], [452, 303, 0.14], [455, 317, 0.12]], 0.024],
    [[[416, 212, 0.05], [440, 250, 0.08], [446, 268, 0.08], [436, 285, 0.06]], 0.022],
    [[[424, 205, 0.0], [452, 226, 0.02], [462, 248, 0.02], [458, 262, 0.02], [468, 274, 0]], 0.017],
    [[[430, 200, -0.02], [460, 224, 0], [471, 240, 0], [470, 256, 0]], 0.014],
    [[[316, 255, 0.08], [312, 285, 0.12], [320, 303, 0.12], [328, 318, 0.1], [321, 333, 0.1], [331, 344, 0.08]], 0.021],
    [[[312, 245, 0.0], [306, 275, 0.02], [311, 300, 0.02], [303, 315, 0]], 0.014],
  ]) strand(R, L, P, r, tone, 18, 6); // prettier-ignore
  return [m, hair, bare(R.mesh)];
};

/* ---------- the one that weeps ---------- */
const ww = curve([[-0.52, 0.03], [-0.49, 0.12], [-0.42, 0.185], [-0.3, 0.238], [-0.15, 0.285], [0, 0.312], [0.15, 0.32], [0.3, 0.305], [0.45, 0.25], [0.55, 0.15], [0.62, 0.03]]), // prettier-ignore
  wSkull = loft(ww, (y) => depth(y * 1.1) * 0.95, (y) => 0.32 * sqrt(max(0.01, 1 - (y / 0.64) ** 2)), -0.52, 0.62, 2.1),
  R3 = head({ box: 'weep', mid: [790, 270], turn: 0.18, tilt: -0.19, z: 0.12, skull: wSkull, bone: B.weep }),
  wEye = [almond([753, 244.5], [785.5, 251], 10, 2.5), almond([811.5, 255], [830.5, 266], 7, 3)],
  wMouth = round([[767, 316], [771, 307], [779, 300.5], [789, 300], [800, 302], [799, 312], [797, 321.5], [784, 319], [774, 318]], 3); // prettier-ignore
const weep = () => {
  const o = (px, py, l = 0) => R3.on([px, py], l),
    face = [
      field(wSkull, [-0.5, 0.5], porc),
      ell(0.11, 0.08, 0.075, { p: add(o(769, 244), [0, 0, 0.045]), sub: true, k: 0.08 }),
      ell(0.09, 0.075, 0.075, { p: add(o(821, 257), [0, 0, 0.045]), sub: true, k: 0.08 }),
      ell(0.095, 0.055, 0.045, { p: add(o(769, 246), [0, 0, -0.035]), ...porc, k: 0.03 }),
      ell(0.075, 0.05, 0.045, { p: add(o(821, 259), [0, 0, -0.035]), ...porc, k: 0.03 }),
      cap(o(797, 236, -0.02), o(797, 279, 0.055), 0.03, 0.04, { ...porc, k: 0.045 }),
      ell(0.034, 0.028, 0.034, { p: o(788, 283, 0.018), ...porc, k: 0.02 }),
      ell(0.032, 0.028, 0.032, { p: o(805, 284, 0.015), ...porc, k: 0.02 }),
      ...LINE(R3, [[755, 234], [775, 227], [790, 224], [797, 222]], 0.012, 0.026, porc, 0.002), // brows, pinched up in the middle
      ...LINE(R3, [[833, 246], [823, 237], [813, 230]], 0.012, 0.024, porc, 0.002),
      ...LINE(R3, [[765, 316], [769, 305], [778, 298], [790, 297], [802, 300], [802, 312]], 0.018, 0.018, porc, 0.008),
      ...LINE(R3, [[765, 317], [774, 321.5], [785, 323], [798, 324.5], [802, 314]], 0.022, 0.018, porc, 0.006),
      ell(0.085, 0.055, 0.045, { p: o(781, 338, -0.01), ...porc, k: 0.05 }),
      ell(0.06, 0.08, 0.05, { p: o(752, 290, 0.03), sub: true, k: 0.08 }), // hollow cheeks
    ]; // prettier-ignore
  const m = mask(R3, {
    prims: face,
    holes: [...wEye, wMouth],
    jaw: [[700, 280], [735, 296], [766, 316], [784, 319], [801, 312], [832, 300], [870, 300], [870, 380], [700, 380]],
    jawBone: B.weepJaw,
  }); // prettier-ignore
  // the hood is wax: it hangs over her brow, and it has begun to run
  const FACE = [[803, 188], [790, 196], [774, 197], [760, 199], [752, 215], [742, 235], [729, 248], [724, 270], [722, 380], [840, 380], [838, 320], [842, 280], [846, 250], [845, 225], [838, 203], [827, 187], [815, 184]], // prettier-ignore
    open = R3.shape(FACE),
    amber = [0x7c5220, 0xd6a04e],
    hood = make({ cell: 0.0125, tris: 2600, span: 0.95, ao: 0.3, prims: [
      field((x, y, z) => { const a = atan2(x, z + 0.05); return loft((y) => ww(max(-0.02, y * 0.88)) * 0.97 + 0.095 * sqrt(max(0, 1 - max(0, y / 0.735) ** 6)), (y) => depth(max(-0.1, y * 0.92)) + 0.05, (y) => 0.43 * sqrt(max(0.02, 1 - ((y - 0.02) / 0.72) ** 2)), -0.62, 0.73, 2)(x, y, z) - 0.016 * sin(a * 9 + 1.5 * sin(y * 5)) * smooth(0.7, 0.3, y); }, [-0.6, 0.7], { color: amber, bone: B.weep }),
      field((x, y, z) => max(open(x, y, z), -0.05 - z), [0, 1], { sub: true, k: 0.02 }),
      field((x, y, z) => max(loft((y) => ww(max(-0.02, y)) + 0.03, (y) => depth(max(-0.1, y)) + 0.02, (y) => 0.36 * sqrt(max(0.02, 1 - ((y - 0.02) / 0.64) ** 2)), -0.7, 0.6, 2)(x, y, z)), [0, 1], { sub: true, k: 0.01 }),
    ] }); // prettier-ignore
  lay(hood, 'weep', R3.to, { lo: 0.05, hi: 0.42, where: (p) => (p[2] > -0.15 ? 1 : 0) });
  const done = [m, hood],
    drop = (u) => [[B.weep, 1 - 0.8 * smooth(0.15, 1, u)], [B.wax, 0.8 * smooth(0.15, 1, u)]], // prettier-ignore
    // cloth of wax between two painted edges, each [px, py, depth]; where nobody painted it, strokes of the same gold
    run = (E0, E1, n, m, fold = 0.03, seen = 1, belly = 0.1) => {
      const [a, b] = [spline(E0, 24), spline(E1, 24)],
        pt = (L, u) => { const q = sat(u) * 24, i = min(23, q | 0); return L[i].map((v, c) => mix(v, L[i + 1][c], q - i)); }, // prettier-ignore
        flat = (u, v) => { const [p, q] = [pt(a, u), pt(b, u)]; return p.map((k, c) => mix(k, q[c], v)); }; // prettier-ignore
      done.push(
        sheet({
          n, m,
          P: (u, v) => { const [x, y, z] = flat(u, v); return R3.off([x, y], z + fold * sin(v * (m > 12 ? 19 : 9) + u * 3) * smooth(0, 0.2, u) + belly * sin(PI * v)); },
          uv: (u, v) => { const [x, y] = flat(u, v); return seen && within('weep', x, y) ? spot('weep', x, y) : patch(WAX, v, u); },
          bone: drop,
        }),
      ); // prettier-ignore
    };
  // down over her shoulder on the left, a shorter fall on the right, and what gathers under her chin
  run([[782, 163, -0.02], [742, 170, -0.02], [716, 190, 0], [700, 228, 0.02], [686, 268, 0.04], [668, 296, 0.1], [648, 318, 0.18], [628, 336, 0.24]], [[796, 180, 0.26], [764, 197, 0.36], [744, 220, 0.38], [728, 252, 0.38], [712, 270, 0.34], [709, 300, 0.32], [704, 338, 0.34], [692, 378, 0.42]], 26, 12);
  run([[818, 180, 0.24], [842, 210, 0.24], [844, 240, 0.24], [840, 280, 0.26], [832, 320, 0.24], [822, 355, 0.2], [806, 408, 0.18]], [[826, 172, 0.05], [856, 240, -0.04], [851, 285, -0.02], [845, 318, 0], [838, 345, 0.02], [829, 376, 0.04], [823, 412, 0.1]], 16, 6);
  run([[752, 330, -0.2], [746, 370, -0.1], [736, 400, 0.02], [724, 425, 0.14], [742, 443, 0.2]], [[836, 330, -0.1], [830, 370, -0.04], [826, 398, 0.02], [820, 414, 0.1], [805, 428, 0.18]], 16, 18, 0.05, 0, 0.02);
  run([[776, 345, -0.12], [770, 380, 0.02], [762, 408, 0.12], [756, 436, 0.2]], [[830, 345, 0.0], [822, 382, 0.1], [812, 408, 0.16], [800, 434, 0.2]], 12, 10, 0.05, 0, 0.05);
  // tongues of it over the breast
  for (const [c, w] of [
    [[[672, 284, 0.1], [650, 314, 0.22], [626, 334, 0.28], [600, 344, 0.32], [588, 338, 0.3]], 15],
    [[[676, 296, 0.14], [654, 330, 0.28], [628, 352, 0.34], [604, 358, 0.36], [590, 374, 0.32]], 19],
    [[[684, 306, 0.18], [664, 346, 0.33], [636, 368, 0.4], [606, 378, 0.42], [588, 400, 0.38]], 20],
    [[[690, 318, 0.22], [674, 360, 0.36], [650, 382, 0.44], [620, 396, 0.45], [604, 420, 0.42], [598, 448, 0.36]], 18],
    [[[696, 334, 0.26], [686, 376, 0.38], [664, 402, 0.45], [640, 416, 0.46], [630, 442, 0.4], [634, 460, 0.36]], 17],
    [[[700, 350, 0.3], [694, 390, 0.4], [676, 416, 0.44], [660, 438, 0.42], [662, 466, 0.38]], 14],
    [[[706, 372, 0.28], [708, 404, 0.34], [698, 430, 0.38], [690, 452, 0.38], [684, 478, 0.34]], 13],
  ]) {
    const S = spline(c, 24),
      side = (u, s) => { const i = min(23, (u * 24) | 0), d = [S[i + 1][0] - S[i][0], S[i + 1][1] - S[i][1]], l = hypot(...d) || 1, k = w * 1.25 * (1 - 0.95 * u ** 1.8) * s, q = S[i].map((v, j) => mix(v, S[i + 1][j], u * 24 - i)); return [q[0] - (d[1] / l) * k, q[1] + (d[0] / l) * k, q[2]]; }, // prettier-ignore
      E = (s) => Array.from({ length: 9 }, (_, i) => side(i / 8, s));
    run(E(-1), E(1), 18, 5, 0.012, 0, 0.015);
  }
  // drops
  const G = new Raw(false);
  G.metal = 0.0;
  const wax = (u, q) => blend(0x8a5a1c, 0xeab850, 0.5 + 0.45 * q[1]);
  for (const [x, y0, y1, z, r] of [[761, 425, 464, 0.3, 0.02], [779, 432, 449, 0.3, 0.017], [800, 415, 465, 0.3, 0.022], [815, 405, 425, 0.24, 0.016], [726, 425, 447, 0.3, 0.014], [750.5, 340, 394, 0.4, 0.014], [765.5, 325, 352, 0.42, 0.011], [808, 315, 344, 0.4, 0.011]])
    strand(G, R3, [[x, y0 - 14, z - 0.06], [x, y0, z], [x, mix(y0, y1, 0.5), z], [x, y1, z]], (u) => { const l = ((1 - u) * (y1 - y0 + 14)) / SCALE / r; return r * max(0.02, l < 2.2 ? 1.05 * sqrt(max(0, 1 - (l - 1.05) ** 2 / 1.12)) * (l > 1.05 ? 1 : 1) + 0.45 * smooth(1, 2.2, l) : 0.45 + 0.7 * smooth(0.5, 0, u)); }, wax, 34, 7, y0 > 380 ? B.wax : B.weep); // prettier-ignore
  // tears that have run down her cheeks and hardened there
  for (const [P, r] of [[[[762, 252], [753, 270], [747, 290], [744, 316]], 0.011], [[[768, 253], [760, 275], [754, 300], [751, 330], [750.5, 345]], 0.013], [[[779, 253], [775, 272], [769, 292]], 0.01], [[[820, 266], [823, 285], [814, 312], [809, 325]], 0.01], [[[828, 267], [825, 285], [820, 300]], 0.009]]) {
    const pts = spline(P, 12).map((q) => R3.on(q, 0.004, solid(face)));
    G.tube(pts, pts.map((_, i) => r * (1 - 0.35 * sin((PI * i) / 12))), 6, wax, B.weep); // prettier-ignore
  }
  done.push(bare(G.mesh));
  return done;
};
// what is behind the faces: nothing much, in the dark
const core = (H, w, h) => {
  const m = make({ cell: 0.03, tris: 260, span: 0.8, ao: 0, prims: [ell(w, h, 0.25, { p: [0, 0.02, -0.02], color: 0x0c0605, bone: H.bone })] });
  return bare(m);
};
// a neck of dark cords. Its foot follows a bone of its own, so that it can stretch, and be let go
function neck(H, k, foot, r) {
  const R = new Raw(false),
    top = [0, -0.3, -0.08],
    end = sub(foot, H.at),
    bn = (u) => [[H.bone, 1 - smooth(0.12, 0.9, u)], [B.neck[k], smooth(0.12, 0.9, u)]]; // prettier-ignore
  R.tube(spline([top, add(top, [0, -0.2, 0]), mix3(top, end, 0.6), end], 8), [0.8, 0.85, 0.85, 0.9, 1, 1.05, 1.15, 1.25, 1.4].map((q) => q * r * 0.85), 10, (u, q) => blend(0x0a0908, 0x2c2622, 0.4 + 0.4 * q[1]), bn);
  for (let i = 0; i < 22; i++) {
    const a = i * 2.4,
      f = (t, w) => { const q = mix3(top, end, t), s = a + w + 1.6 * sin(t * 3 + i); return add(q, [sin(s) * r * (0.92 + 0.4 * t), 0.03 * sin(t * 9 + i), cos(s) * r * (0.92 + 0.4 * t)]); }; // prettier-ignore
    R.tube(spline([0, 0.25, 0.5, 0.75, 1].map((t) => f(t, 0)), 10), Array.from({ length: 11 }, (_, j) => (0.012 + 0.012 * sin(i * 7) ** 2) * (1 + 0.4 * sin(j * 1.3 + i))), 5, (u, q) => blend(0x15110e, i % 4 ? 0x4a3f34 : 0x8a6a3a, 0.4 + 0.45 * q[1]), bn); // prettier-ignore
  }
  return bare(R.mesh);
}
const mix3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

/* ---------- the arm she holds out ---------- */
const armTo = ([x, y], [, , nz]) => [...pixel(x, y), abs(nz)],
  AZ = 0.42,
  at = (px, py, z = 0) => world(px, py, AZ + z);
const arm = () => {
  const ivory = { color: IVORY },
    ring = (a, b, t, r, w = 0.012) => { const c = mix3(a, b, t), d = unit(sub(b, a)); return field((x, y, z) => { const q = sub([x, y, z], c), l = q[0] * d[0] + q[1] * d[1] + q[2] * d[2]; return hypot(max(0, abs(l) - w), hypot(...sub(q, d.map((v) => v * l))) - r) - 0.011; }, [0, 1], { color: GILT, metal: 1, bone: B.fore }); }, // prettier-ignore
    E = at(420, 556, -0.02),
    Wr = at(330, 495, 0),
    // from the knuckle out, [px, py, depth], and how thick at each joint
    F = [
      [[258, 446, 0.03], [231, 427, 0.05], [221.5, 407.5, 0.08], [212, 385, 0.1], 0.05],
      [[264, 455, 0.08], [251.5, 429.5, 0.12], [254.5, 404, 0.15], [259, 384, 0.16], 0.052],
      [[280, 463, 0.13], [279.5, 437.5, 0.18], [288, 414.5, 0.22], [301, 397.5, 0.23], 0.05],
      [[301, 470, 0.14], [305, 446.5, 0.19], [313, 430.5, 0.22], [321.5, 417.5, 0.22], 0.044],
    ],
    fore = make({ cell: 0.0125, tris: 1500, span: 0.95, center: mix3(E, Wr, 0.5), prims: [
      cap(E, mix3(E, Wr, 0.96), 0.215, 0.108, { ...ivory, bone: B.fore }),
      ell(0.2, 0.17, 0.18, { p: at(395, 535), r: [0, 0, -0.6], ...ivory, bone: B.fore, k: 0.08 }),
    ] }), // prettier-ignore
    rings = make({ cell: 0.0095, tris: 700, span: 0.95, center: mix3(E, Wr, 0.6), ao: 0.2, prims: [ring(E, Wr, 0.965, 0.107, 0.012), ring(E, Wr, 1.03, 0.088, 0.003)] }),
    palm = [
      cap(at(327, 492), at(300, 466, 0.03), 0.09, 0.13, { ...ivory, bone: B.hand }),
      cap(at(300, 466, 0.03), at(268, 445, 0.03), 0.12, 0.085, { ...ivory, bone: B.hand, k: 0.05 }),
      cap(at(262, 443, 0.02), at(232, 428, 0.04), 0.075, 0.055, { ...ivory, bone: B.hand, k: 0.04 }),
      cap(at(306, 455, -0.05), at(300, 425, -0.09), 0.1, 0.075, { ...ivory, bone: B.hand, k: 0.04 }), // the root of the thumb, behind
    ],
    digits = F.flatMap(([a, b, c, d, r]) => [[a, b, 1.05, 0.95, B.hand], [b, c, 0.93, 0.86, B.finger], [c, d, 0.85, 0.62, B.finger]].map(([p, q, r0, r1, bone], i) => cap(at(...p), at(...q), r * r0, r * r1, { ...ivory, bone, k: i ? 0.002 : 0.012 }))),
    thumb = [cap(at(301, 424, -0.09), at(285, 400, -0.08), 0.066, 0.06, { ...ivory, bone: B.hand, k: 0.004 }), cap(at(285, 400, -0.08), at(276.5, 380, -0.06), 0.058, 0.044, { ...ivory, bone: B.hand, k: 0.002 })],
    hand = make({ cell: 0.0082, tris: 3600, span: 0.75, center: at(280, 435, 0.05), ao: 0.35, soft: 0.012, slack: 0.012, reach: 0.004, prims: [...palm, ...digits, ...thumb] }),
    joints = new Raw(false);
  joints.metal = 1;
  for (const [a, b, c, d, r] of F)
    for (const [p, q, k, bone] of [[a, b, 1.04, B.hand], [b, c, 0.98, B.finger], [c, d, 0.9, B.finger]]) {
      const o = at(...p), n = unit(sub(at(...q), o)), s = unit(cross(n, [0, 0, 1])), f = cross(n, s);
      joints.tube(Array.from({ length: 12 }, (_, i) => add(add(o, s, cos((i / 12) * TAU) * r * k), f, sin((i / 12) * TAU) * r * k)), 0.008, 5, gold, bone, true);
    } // prettier-ignore
  const box = (m, o) => lay(m, 'arm', armTo, { lo: 0.05, hi: 0.4, ...o });
  return [box(fore, { where: (p, px, py) => 1 - smooth(415, 430, px) }), bare(rings), box(hand), bare(joints.mesh)];
};
// one leg comes out of the gown. Its middle and girth, by height
const lx = curve([[0, 0.3], [0.5, 0.4], [1.0, 0.54], [1.5, 0.54], [2.1, 0.42], [2.7, 0.28]]),
  lr = curve([[0.08, 0.05], [0.2, 0.075], [0.45, 0.13], [0.65, 0.15], [0.85, 0.145], [1.0, 0.2], [1.2, 0.275], [1.4, 0.31], [1.7, 0.3], [2.1, 0.27], [2.7, 0.24]]), // prettier-ignore
  lz = curve([[0, 0.12], [0.5, 0.26], [1.0, 0.5], [1.4, 0.48], [2.1, 0.24], [2.7, 0.05]]); // prettier-ignore
const leg = () => {
  const m = make({ cell: 0.0175, tris: 1700, span: 1.6, center: [0.4, 1.3, 0.2], prims: [
      field((x, y, z) => { const Y = max(0.08, min(2.6, y)); return max((hypot(x - lx(Y), z - lz(Y)) - lr(Y)) * 0.85, 0.08 - y, y - 2.6); }, [0, 2.6], { color: IVORY, bone: B.hem }),
      cap([0.3, 0.14, 0.13], [0.29, -0.12, 0.27], 0.058, 0.04, { color: IVORY, bone: B.hem, k: 0.05 }),
      cap([0.29, -0.12, 0.27], [0.29, -0.2, 0.34], 0.042, 0.024, { color: IVORY, bone: B.hem, k: 0.02 }),
    ] }); // prettier-ignore
  return [lay(m, 'leg', ([x, y], [, , nz]) => [...pixel(x, y), nz], { lo: 0.2, hi: 0.55, where: (p, px, py) => smooth(862, 850, py) * smooth(738, 748, py) })];
};

/* ---------- the dark under the flock, and the gown ---------- */
const TY = [[0.2, 2.25], [0.8, 1.8], [1.5, 1.25], [2.1, 0.84], [2.5, 0.63], [2.8, 0.66], [3.2, 0.86], [3.7, 1.02], [4.1, 0.95], [4.35, 0.6], [4.6, 0.25]], // js/boss_choir.js lays the flock along the same line
  tw = curve(TY),
  body = (u) => (u > 3 ? B.chest : B.root),
  bodyBone = (y) => (y > 2.4 ? [[B.root, 1 - smooth(2.4, 3.2, y)], [B.chest, smooth(2.4, 3.2, y)]] : [[B.root, smooth(0.4, 2.4, y)], [B.hem, 1 - smooth(0.4, 2.4, y)]]), // prettier-ignore
  ragUV = (seed) => (u, v) => patch(RAGS, (seed * 0.377) % 0.82 + 0.17 * v, u);
const gown = () => {
  const lump = (x, y, z) => 0.05 * sin(x * 9 + y * 5) * sin(y * 8 - z * 7) + 0.035 * sin(x * 19 - y * 13 + z * 11),
    trunk = make({ cell: 0.035, tris: 1700, span: 2.2, center: [0, 3.3, 0], ao: 0.6, skin: (x, y) => Object.fromEntries(bodyBone(y)), prims: [
      field((x, y, z) => loft((y) => tw(y) * 0.8, (y) => 0.2 + tw(y) * 0.38, (y) => 0.2 + tw(y) * 0.32, 2.0, 4.6, 2)(x, y, z) - lump(x, y, z), [2, 4.6], { color: [0x14110f, 0x1d1917] }),
    ] }), // prettier-ignore
    out = [bare(trunk)],
    slit = (y) => mix(0.3, 0.62, smooth(0.6, 2.4, y)), // where the leg comes through, as an angle from straight ahead
    die = (i) => { const s = sin(i * 127.1) * 43758.5; return s - Math.floor(s); }; // prettier-ignore
  // a cone of cloth, closed behind and at the sides; then torn lengths of it, laid over one another
  const R = (y, a) => { const k = tw(y); return [sin(a) * k, cos(a) * (0.16 + k * (cos(a) > 0 ? 0.5 : 0.56))]; }, // prettier-ignore
    away = (p) => [p[0], 0.2, p[2]];
  // folds that start at her waist, deepen, and fan out over the floor
  const fold = (v) => 1 - 1.6 * abs(sin(v * 27 + 1.2 * sin(v * 11))) ** 0.7 + 0.5 * sin(v * 113 + 3 * sin(v * 17)),
    torn = (v) => 0.2 * abs(sin(v * 31 + 1)) ** 3 + 0.12 * abs(sin(v * 83)) + 0.1 * sin(v * 211) ** 2;
  out.push(
    sheet({
      n: 16, m: 168, out: away,
      P: (u0, v) => {
        const u = u0 * (1 - torn(v)),
          y = max(0.04, 3.05 - 3.05 * u),
          g = 0.03 + 0.3 * smooth(0.25, 0.8, u),
          a = slit(y) + g + (v + 0.004 * sin(v * 70) * u) * (TAU - 2 * g),
          [x, z] = R(max(0.2, y), a),
          edge = smooth(0.0, 0.02, v) * smooth(1, 0.98, v),
          f = 0.93 + 0.11 * fold(v) * smooth(0.02, 0.6, u) * edge + 0.08 * (1 - edge) * u + 0.22 * (0.5 + 0.5 * sin(v * 19)) * u ** 4;
        return [x * f, y, z * f];
      },
      uv: (u, v) => patch(RAGS, abs(((v * 5) % 2) - 1), 0.06 + 0.9 * u),
      bone: (u, v, p) => bodyBone(p[1]),
    }),
  ); // prettier-ignore
  const N = 22;
  for (let i = 0; i < N; i++) {
    const r0 = 0.34 + ((i + 0.5 * die(i)) / N) * (TAU - 0.68),
      l = mix(2.1, 2.9, die(i + 50)),
      y0 = 3.1 - 0.9 * die(i + 9),
      w = mix(0.14, 0.27, die(i + 20)),
      fl = 0.1 + 0.55 * die(i + 70) ** 2 * abs(sin(r0)),
      ph = die(i + 33) * TAU;
    out.push(
      sheet({
        n: 13, m: 10, out: away,
        P: (u0, v) => {
          const u = u0 * (1 - 0.3 * abs(sin(v * 6.3 + i * 2.1)) ** 2 - 0.12 * abs(sin(v * 23 + i))),
            y = max(0.06, y0 - l * u + fl * 0.6 * u ** 3),
            a = slit(y) + r0 + (v - 0.5) * 2 * w * (0.8 + 0.25 * u) + 0.06 * sin(u * 6 + ph) * u,
            [x, z] = R(max(0.25, y), a),
            f = 1.02 + 0.03 * (i % 3) + (0.05 + 0.05 * sin(v * 11 + ph)) * smooth(0, 0.6, u) + fl * u ** 2.6;
          return [x * f, y + 0.1 * fl * sin(u * 8 + ph) * u, z * f];
        },
        uv: ragUV(i + 1),
        bone: (u, v, p) => bodyBone(p[1]),
      }),
    ); // prettier-ignore
  }
  // mail, or lace, above the knee
  out.push(sheet({ n: 8, m: 8, P: (u, v) => { const y = mix(2.6, 1.36 + 0.3 * v, u), a = mix(-1.5, 1.5, v), r = lr(y) + 0.022; return [lx(y) + sin(a) * r, y, lz(y) + cos(a) * r]; }, uv: (u, v) => patch(LACE, v, 0.95 * u), bone: B.hem })); // prettier-ignore
  // long ribbons that wind in and out of the flock
  const rib = (P, w, seed, hue) => {
    const S = spline(P, 40);
    out.push(
      sheet({
        n: 40, m: 2,
        P: (u, v) => { const i = min(39, (u * 40) | 0), p = mix3(S[i], S[i + 1], u * 40 - i), k = w * sin(PI * min(1, 0.06 + u * 0.96)) ** 0.5 * (v - 0.5); return add(p, [0.35 * k * sin(u * 14 + seed), k * (0.75 + 0.25 * sin(u * 11 + seed)), k * cos(u * 13 + seed) * 0.8]); },
        uv: (u, v) => patch(RAGS, 0.3, u), worn: 0, color: (u, v) => shade(blend(0x2a2420, hue, 0.45 + 0.4 * sin(u * 14 + seed) + 0.2 * (v - 0.5)), 1),
        bone: (u, v, p) => bodyBone(p[1]),
      }),
    ); // prettier-ignore
  };
  for (let i = 0; i < 13; i++) {
    const y = 4.0 - i * 0.24,
      a = die(i + 5) * 3.4 - 1.7,
      s = i % 2 ? 1 : -1,
      L = 1.6 + die(i + 6) * 1.2;
    rib(
      Array.from({ length: 8 }, (_, k) => { const t = k / 7, b = a + s * L * (t - 0.4), Y = y - 0.55 * t + 0.13 * sin(t * 9 + i), [x, z] = R(max(0.6, Y), b), f = 1.02 + 0.1 * sin(t * 7 + i * 2) + 0.55 * max(0, t - 0.72); return [x * f, Y, z * f + 0.05]; }), // prettier-ignore
      0.07 + 0.05 * die(i + 8), i, i % 3 ? 0x6a5c4e : 0x8f7f6c,
    ); // prettier-ignore
  }
  return out;
};
const WINGS = [
  { at: [0.45, 3.72, -0.42], size: 0.95, seed: 4, broad: 1.4 },
  { at: [0.4, 2.62, -0.4], size: 0.9, seed: 5, broad: 1.4 },
];
// The leading edge of each wing: a dark arm with gold leaf rubbed along the top of it
function wingArms() {
  const R = new Raw(false);
  WINGS.forEach(({ at: [ax, ay, az], size }, k) => {
    for (const side of [0, 1]) {
      const s = side ? -1 : 1,
        E = [1.1 * size, 0.42 * size],
        X = [1.75 * size, 0.46 * size],
        along = (t) => (t < 0.55 ? [E[0] * (t / 0.55), E[1] * sin(((t / 0.55) * PI) / 2) ** 1.15] : [mix(E[0], X[0], (t - 0.55) / 0.45), mix(E[1], X[1], (t - 0.55) / 0.45) + 0.05 * size * sin(((t - 0.55) / 0.45) * PI)]), // prettier-ignore
        P = (t, up, z) => { const [x, y] = along(t); return [s * (ax + x), ay + y + up, az + z]; }, // prettier-ignore
        bn = (t) => { const w = smooth(0.36, 0.7, t); return [[B.wing[k][side], 1 - w], [B.tip[k][side], w]]; }, // prettier-ignore
        N = 18;
      R.metal = 0;
      R.tube(Array.from({ length: N + 1 }, (_, i) => P(i / N, 0.0, 0.05)), Array.from({ length: N + 1 }, (_, i) => size * mix(0.13, 0.045, (i / N) ** 0.7)), 9, (u, q) => blend(blend(0x0e0c0c, 0x2b2623, 0.5 + 0.5 * q[1]), 0x8a6430, smooth(0.35, 0.95, q[1]) * (0.35 + 0.4 * sin(u * 37) ** 2)), bn); // prettier-ignore
    }
  });
  return bare(R.mesh);
}

/* ---------- a cherub of the flock, for those in front; and a much plainer one for the crowd behind ---------- */
// They hang in the air with their arms out and their knees drawn up. wings are flapped by the shader, by how far out they reach
const MARBLE = [0x7d7365, 0xd8d0bf];
const LIMBS = (o, k) => [
  cap([0.07, 0.115, 0], [0.165, 0.045, 0.045], 0.037, 0.028, { ...o, k }),
  cap([0.165, 0.045, 0.045], [0.235, 0.015, 0.11], 0.027, 0.02, { ...o, k: 0.012 }),
  sphere(0.024, { p: [0.25, 0.012, 0.125], ...o, k: 0.01 }),
  cap([-0.07, 0.115, 0], [-0.15, 0.03, 0.03], 0.037, 0.028, { ...o, k }),
  cap([-0.15, 0.03, 0.03], [-0.215, -0.035, 0.09], 0.027, 0.02, { ...o, k: 0.012 }),
  sphere(0.024, { p: [-0.228, -0.045, 0.102], ...o, k: 0.01 }),
  cap([0.045, -0.11, 0.01], [0.085, -0.225, 0.055], 0.052, 0.038, { ...o, k }),
  cap([0.085, -0.225, 0.055], [0.12, -0.335, -0.03], 0.036, 0.022, { ...o, k: 0.015 }),
  ell(0.02, 0.028, 0.04, { p: [0.125, -0.36, -0.02], ...o, k: 0.012 }),
  cap([-0.04, -0.11, 0.01], [-0.015, -0.235, 0.065], 0.052, 0.038, { ...o, k }),
  cap([-0.015, -0.235, 0.065], [0.03, -0.325, -0.045], 0.036, 0.022, { ...o, k: 0.015 }),
  ell(0.02, 0.028, 0.04, { p: [0.036, -0.35, -0.035], ...o, k: 0.012 }),
]; // prettier-ignore
function putto(fine, still = false) {
  const o = { color: MARBLE },
    k = 0.03,
    limbs = still
      ? [
          // one arm across its belly, the other flung up; its legs to the other side
          cap([0.07, 0.115, 0], [0.145, 0.03, 0.05], 0.037, 0.028, { ...o, k }),
          cap([0.145, 0.03, 0.05], [0.05, 0.005, 0.115], 0.027, 0.02, { ...o, k: 0.012 }),
          sphere(0.024, { p: [0.035, 0.008, 0.115], ...o, k: 0.01 }),
          cap([-0.07, 0.12, 0], [-0.17, 0.11, 0.05], 0.037, 0.028, { ...o, k }),
          cap([-0.17, 0.11, 0.05], [-0.235, 0.185, 0.09], 0.027, 0.02, { ...o, k: 0.012 }),
          sphere(0.024, { p: [-0.245, 0.202, 0.098], ...o, k: 0.01 }),
          cap([0.04, -0.11, 0.01], [0.02, -0.225, 0.085], 0.052, 0.038, { ...o, k }),
          cap([0.02, -0.225, 0.085], [-0.045, -0.32, 0.0], 0.036, 0.022, { ...o, k: 0.015 }),
          ell(0.02, 0.026, 0.04, { p: [-0.056, -0.345, 0.01], ...o, k: 0.012 }),
          cap([-0.045, -0.11, 0.01], [-0.085, -0.23, 0.03], 0.052, 0.038, { ...o, k }),
          cap([-0.085, -0.23, 0.03], [-0.15, -0.315, -0.06], 0.036, 0.022, { ...o, k: 0.015 }),
          ell(0.02, 0.026, 0.04, { p: [-0.165, -0.338, -0.05], ...o, k: 0.012 }),
        ]
      : LIMBS(o, k),
    prims = [
      ell(0.075, 0.1, 0.068, { p: [0, 0.06, 0.0], ...o }), // chest
      ell(0.08, 0.085, 0.078, { p: [0.004, -0.055, 0.008], ...o, k: 0.05 }), // belly
      cap([0, 0.13, 0], [0, 0.19, 0.005], 0.035, 0.034, { ...o, k: 0.02 }),
      ell(0.088, 0.1, 0.092, { p: [0, 0.262, 0.012], ...o, k: 0.012 }),
      ell(0.055, 0.035, 0.035, { p: [0, 0.225, 0.072], ...o, k: 0.03 }), // round cheeks
      ell(0.012, 0.014, 0.014, { p: [0, 0.24, 0.112], ...o, k: 0.012 }),
      ell(0.02, 0.013, 0.02, { p: [0.034, 0.27, 0.112], sub: true, mirror: true, k: 0.014 }),
      ...limbs,
    ]; // prettier-ignore
  const m = meshPart({ cell: 0.0125, tris: fine ? 620 : 110, span: 0.6, ao: 1.3, reach: 0.005, prims }, solid(prims));
  if (fine) {
    // curls, a face, and a scrap of cloth
    const curls = Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, y = 1 - (i / 11) * 1.05, r = sqrt(1 - y * y); return [sin(a) * r * 0.088, 0.272 + y * 0.084, cos(a) * r * 0.078 - 0.014]; }).filter((p) => p[2] < 0.05 || p[1] > 0.32), // prettier-ignore
      hair = curls.map((p) => sphere(0.034, { p, color: [0x3e362d, 0x9c917e], k: 0.003 })),
      cloth = [field((x, y, z) => max(abs(hypot(x / 1.05, (z - 0.008) / 1.0) - 0.088 - 0.006 * sin(atan2(x, z) * 9)) - 0.007, abs(y + 0.115 + 0.25 * x) - 0.032), [-0.16, -0.07], { color: [0x5a4c3e, 0x8f7f6c] })];
    const parts = [m, meshPart({ cell: 0.0125, tris: 210, span: 0.4, center: [0, 0.27, 0], ao: 0.4, reach: 0.003, prims: hair }, solid(hair)), meshPart({ cell: 0.011, tris: 60, span: 0.3, center: [0, -0.11, 0], ao: 0, prims: cloth }, solid(cloth))],
      R = new Raw(false),
      dab = (x, y, rx, ry, c, z = 0.0) => {
        const n = 6, g = [], zz = (X, Y) => solid(prims) && (() => { let q = 0.2; for (let i = 0; i < 30; i++) q -= solid(prims)(X, Y, q) * 0.8; return q + 0.0025 + z; })(), mid = R.v([x, y, zz(x, y)], [0, 0, 1], c);
        for (let i = 0; i < n; i++) { const X = x + cos((i / n) * TAU) * rx, Y = y + sin((i / n) * TAU) * ry; g.push(R.v([X, Y, zz(X, Y)], [0, 0, 1], c)); }
        for (let i = 0; i < n; i++) R.t(mid, g[i], g[(i + 1) % n]);
      }; // prettier-ignore
    for (const s of SIDES) dab(s * 0.034, 0.266, 0.0165, 0.0145, 0x2a211b);
    dab(0, 0.207, 0.016, 0.0075, 0x3a261e);
    for (const q of parts.slice(1)) { const b = m.p.length / 3; for (const c of 'pncmjw') m[c].push(...q[c]); m.i.push(...q.i.map((v) => v + b)); } // prettier-ignore
    const b = m.p.length / 3;
    for (const c of 'pncmjw') m[c].push(...R.mesh[c]);
    m.i.push(...R.mesh.i.map((v) => v + b));
  }
  // wings: long feathers under short ones, round at the end, each with a shadow down one side
  const F = new Raw(false),
    col = (u, v) => blend(0x4d453b, 0xdcd4c4, 0.62 + 0.45 * v - 0.25 * (1 - u) ** 2);
  for (const s of SIDES) {
    const quill = (x, y, a, l, w, z) => { const W = (u) => w * (0.62 + 0.38 * smooth(0, 0.6, u)) * (1 - 0.62 * u ** 5), A = (u) => a - 0.35 * u * u; F.leaf({ n: fine ? 3 : 2, m: fine ? 2 : 1, back: 0, th: 0.006, flip: -s, P: (u, v) => [s * (x + cos(A(u)) * l * u - sin(a) * v * W(u)), y + sin(A(u)) * l * u + cos(a) * v * W(u), z - 0.05 * u + 0.012 * v], front: fine ? col : () => 0xa89e90 }); }; // prettier-ignore
    if (fine) {
      for (let i = 0; i < 7; i++) quill(0.04 + 0.034 * i, 0.1 + 0.034 * i, mix(-0.45, 1.0, i / 6), mix(0.14, 0.27, i / 6), 0.04, -0.092 - 0.003 * i);
      for (let i = 0; i < 5; i++) quill(0.03 + 0.042 * i, 0.12 + 0.042 * i, mix(-0.2, 1.0, i / 4), 0.115, 0.036, -0.076);
    } else for (let i = 0; i < 4; i++) quill(0.045 + 0.055 * i, 0.1 + 0.055 * i, mix(-0.2, 0.95, i / 3), mix(0.17, 0.26, i / 3), 0.055, -0.08);
  }
  const b = m.p.length / 3;
  for (const c of 'pncmjw') m[c].push(...F.mesh[c]);
  m.i.push(...F.mesh.i.map((v) => v + b));
  m.m.fill(0);
  return m;
}

/* ---------- the one voice left: what all of it had been copying ---------- */
const INK = 0x3a1a2c,
  WHITE = 0xe8e2d6;
const kid = [
  { cell: 0.02, tris: 520, span: 1, center: [0, 0.4, 0], ao: 0.5, prims: [
    field((x, y, z) => { const t = sat((0.78 - y) / 0.76), a = atan2(x, z), r = mix(0.1, 0.36, t ** 0.85); return max((hypot(x, z) - r - 0.03 * t * cos(a * 9)) * 0.75, 0.02 + 0.03 * abs(sin(a * 4.5)) - y, y - 0.8); }, [0, 0.8], { color: [0x4a4038, 0xd8cfc0] }),
    ...SIDES.map((s) => cap([s * 0.12, 0.68, 0.02], [s * 0.1, 0.5, 0.22], 0.075, 0.085, { color: [0xe6dfd2, 0xb8ad9c], k: 0.03 })), // sleeves meeting in front
    sphere(0.05, { p: [0, 0.5, 0.27], color: WHITE, k: 0.02 }),
  ] },
  { cell: 0.018, tris: 150, span: 0.6, center: [0, 0.7, 0], ao: 0.2, prims: [tor(0.12, 0.05, { p: [0, 0.79, 0], color: 0x8a2c38 }), cap([0.02, 0.76, 0.13], [0.07, 0.56, 0.18], 0.035, 0.02, { color: 0x8a2c38 }), cap([-0.02, 0.76, 0.13], [-0.06, 0.6, 0.18], 0.035, 0.02, { color: 0x8a2c38 })] },
  ...SIDES.map((s) => ({ cell: 0.018, tris: 110, span: 0.8, center: [s * 0.3, 0.7, -0.15], ao: 0.2, prims: [0, 1, 2].map((i) => ell(0.2 - i * 0.03, 0.055, 0.025, { p: [s * (0.28 - i * 0.03), 0.76 - i * 0.085, -0.13 - i * 0.012], r: [0, s * 0.35, s * (0.55 - i * 0.42)], color: [0xa89e90, 0xe6dfd2], k: 0.012 })) })),
]; // prettier-ignore
const K = 0.335; // its head, seen from its own middle
const kidZ = (x, y) => sqrt(max(0, K * K - x * x - y * y));
const mark = (x, y, r, c, sy = 1) => ell(r, r * sy, 0.02, { p: [x, y, kidZ(x, y) - 0.002], r: [-y / K, x / K, 0], color: c });
const crown = [
  { cell: 0.022, tris: 420, span: 0.6, ao: 0.2, prims: [sphere(K, { color: [0xd4ccc0, 0xe8e2d6] }), ell(0.08, 0.1, 0.12, { p: [0, -0.115, K - 0.02], sub: true, k: 0.02 })] },
  { cell: 0.022, tris: 380, span: 0.8, ao: 0.4, prims: [field((x, y, z) => { const q = hypot(x, y, z + 0.02) - K - 0.045; return max(q, -(q + 0.09), 0.16 + 0.1 * cos(atan2(x, z) * 2) - 0.02 * abs(sin(atan2(x, z) * 7)) - y - 0.45 * smooth(0.12, -0.2, z)) * 0.8; }, [-0.2, 0.36], { color: [0x1b332b, 0x5a8570] }), sphere(0.13, { p: [0, 0.42, -0.06], color: [0x1b332b, 0x5a8570], k: 0.03 })] },
  { cell: 0.012, tris: 130, span: 0.5, ao: 0, prims: [mark(0, -0.115, 0.06, 0x2a1008, 1.25), mark(0.2, -0.09, 0.045, 0xc08a78), mark(-0.2, -0.09, 0.045, 0xc08a78)] },
  { cell: 0.011, tris: 120, span: 0.5, ao: 0, prims: SIDES.flatMap((s) => [-1, 0, 1].map((u) => { const f = (v) => [s * (0.125 + v * 0.05), 0.03 - 0.024 * (1 - v * v), kidZ(0.125 + v * 0.05, 0.02) + 0.004]; return cap(f(u - 0.5 < -1 ? -1 : u - 0.5), f(u + 0.5 > 1 ? 1 : u + 0.5), 0.011, 0.011, { color: INK }); })) },
]; // prettier-ignore

// Every part is kept in tools/.parts. Name some to remake only those: node boss_choir.mjs calm gown
const only = process.argv.slice(2),
  DIR = new URL('./.parts/', import.meta.url),
  kept = (k, make) => {
    const f = new URL(`choir-${k}.json`, DIR);
    if (only.length && !only.includes(k) && fs.existsSync(f)) return JSON.parse(fs.readFileSync(f));
    const m = make();
    fs.mkdirSync(DIR, { recursive: true });
    fs.writeFileSync(f, JSON.stringify(m, (_, v) => (typeof v === 'number' ? +v.toFixed(5) : v)));
    return m;
  },
  FEET = [[0, 4.05, 0.05], [-0.62, 3.95, 0.05], [0.66, 3.95, 0.05]],
  whole = (H, list) => move(join(list), H.at); // prettier-ignore
if (!only.length || only.some((k) => k !== 'small')) {
  const faces = join([
      kept('calm', () => whole(C, [...calm(), core(C, 0.33, 0.5)])),
      kept('laugh', () => whole(L, [...laugh(), core(L, 0.29, 0.42)])),
      kept('weep', () => whole(R3, [...weep(), core(R3, 0.27, 0.42)])),
    ]),
    figure = join([
      kept('arm', () => join(arm())),
      kept('leg', () => join(leg())),
      kept('gown', () => join(gown())),
      kept('necks', () => join([wingArms(), ...[C, L, R3].map((H, i) => move(neck(H, i, FEET[i], [0.2, 0.17, 0.16][i]), H.at))])),
    ]);
  console.log('faces', faces.i.length / 3, 'figure', figure.i.length / 3);
  WINGS.forEach((w, k) => wing(figure, { ...w, bones: B.wing[k], tips: B.tip[k] }));
  sculpt('boss_choir', { faces, figure }, { skinned: true });
}
if (!only.length || only.includes('small')) sculpt('boss_choir_s', { near: putto(true), still: putto(true, true), far: putto(false), kid, head: crown });
