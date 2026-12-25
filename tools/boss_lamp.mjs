// Ignace, the Lamplighter: coat, thin limbs, a bunch of lanterns for a face, a snuffer for a hat and the pole.
// Mostly sheets, tubes and lathed lanterns built by hand; hands and shoes come from distance fields.
// Arms are modelled straight out to the sides, the pole stands by itself behind; js/boss_lamp.js poses them all.
import { sculpt, build, ell, cap } from './sculpt.mjs';

const { hypot, max, min, abs, sin, cos, atan2, PI } = Math,
  TAU = PI * 2;
const mix = (a, b, t) => a + (b - a) * t,
  sat = (v) => max(0, min(1, v)),
  smooth = (a, b, v) => ((v = sat((v - a) / (b - a))), v * v * (3 - 2 * v)),
  lin = (h) => [16, 8, 0].map((s) => (((h >> s) & 255) / 255) ** 2.2),
  mixC = (a, b, t) => a.map((v, i) => mix(v, b[i], t)),
  sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  norm = (a) => {
    const l = hypot(...a) || 1;
    return a.map((v) => v / l);
  };

// bones, in the order js/boss_lamp.js builds them; pairs are [its left, its right]
const B = {
  pelvis: 0, spine: 1, chest: 2, neck1: 3, neck2: 4, head: 5, hat: 6, lamp: 7, // six lanterns, 7 to 12
  up: [13, 14], mid: [15, 16], fore: [17, 18], hand: [19, 20], finger: [21, 22],
  thigh: [23, 24], shin: [25, 26], hock: [27, 28], foot: [29, 30],
  coat: [31, 32, 33, 34], tail: [35, 36, 37, 38], // front left, front right, back left, back right
  pole: 39, hook: 40,
}; // prettier-ignore

const TALLOW = lin(0xf6e4b8),
  HONEY = lin(0xdf9f4c),
  SOOT = lin(0x3b2430),
  LINING = lin(0x173a40),
  GOLD = lin(0xf0b440),
  PALE = lin(0xfff1cf),
  SLEEVE = lin(0x1f4046),
  VERD = lin(0x4fa08c),
  VERD2 = lin(0x9fdcc0);

const empty = () => ({ p: [], n: [], c: [], j: [], w: [], i: [] });
const put = (M, p, n, c, skin) => {
  M.p.push(...p);
  M.n.push(...norm(n));
  M.c.push(...c);
  const L = Object.entries(skin)
      .filter((q) => q[1] > 0.004)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4),
    t = L.reduce((a, b) => a + b[1], 0);
  for (let a = 0; a < 4; a++) {
    M.j.push(L[a] ? +L[a][0] : 0);
    M.w.push(L[a] ? L[a][1] / t : 0);
  }
  return M.p.length / 3 - 1;
};
// a cloth with two faces. at(u, v) => position, u goes round and v goes down; colour(u, v, inside)
function sheet(M, { nu, nv, at, colour, skin, thick = 0.05, lining }) {
  const out = [],
    inn = [];
  for (let r = 0; r <= nv; r++)
    for (let k = 0; k <= nu; k++) {
      const u = k / nu,
        v = r / nv,
        e = 1e-3,
        p = at(u, v),
        du = sub(at(min(1, u + e), v), at(max(0, u - e), v)),
        dv = sub(at(u, min(1, v + e)), at(u, max(0, v - e))),
        n = norm(cross(dv, du)),
        s = skin(...p, u, v);
      out.push(put(M, p, n, colour(u, v, 0), s));
      inn.push(put(M, lining ? lining(u, v) : p.map((q, i) => q - n[i] * thick), n.map((q) => -q), colour(u, v, 1), s)); // prettier-ignore
    }
  const W = nu + 1,
    quad = (a, b, c, d) => M.i.push(a, b, c, a, c, d);
  for (let r = 0; r < nv; r++)
    for (let k = 0; k < nu; k++) {
      const a = r * W + k,
        b = a + 1,
        c = a + W + 1,
        d = a + W;
      quad(out[a], out[d], out[c], out[b]);
      quad(inn[a], inn[b], inn[c], inn[d]);
    }
  for (let k = 0; k < nu; k++) {
    const a = nv * W + k;
    quad(out[a], inn[a], inn[a + 1], out[a + 1]);
    quad(out[k + 1], inn[k + 1], inn[k], out[k]);
  }
  for (let r = 0; r < nv; r++) {
    const a = r * W,
      b = a + nu;
    quad(out[a], inn[a], inn[a + W], out[a + W]);
    quad(out[b + W], inn[b + W], inn[b], out[b]);
  }
}
// a round limb through rings [x, y, z, radius, colour, skin]
function tube(M, rings, n = 6, mirror = false) {
  for (const s of mirror ? [1, -1] : [1]) {
    let X = null;
    const ids = rings.map((q, i) => {
      const a = rings[max(0, i - 1)],
        b = rings[min(rings.length - 1, i + 1)],
        d = norm(sub(b, a).slice(0, 3)),
        ref = X ?? (abs(d[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]),
        Y = norm(cross(d, ref));
      X = norm(cross(Y, d));
      const slope = (a[3] - b[3]) / (hypot(...sub(b, a).slice(0, 3)) || 1);
      return Array.from({ length: n }, (_, k) => {
        const f = (k / n) * TAU,
          o = [0, 1, 2].map((c) => X[c] * cos(f) + Y[c] * sin(f));
        return put(
          M,
          [(q[0] + o[0] * q[3]) * s, q[1] + o[1] * q[3], q[2] + o[2] * q[3]],
          [(o[0] + d[0] * slope) * s, o[1] + d[1] * slope, o[2] + d[2] * slope],
          q[4],
          typeof q[5] === 'function' ? q[5](s > 0 ? 0 : 1) : q[5],
        );
      });
    });
    for (let i = 0; i < ids.length - 1; i++)
      for (let k = 0; k < n; k++) {
        const a = ids[i][k],
          b = ids[i][(k + 1) % n],
          c = ids[i + 1][(k + 1) % n],
          d = ids[i + 1][k];
        if (s > 0) M.i.push(a, b, c, a, c, d);
        else M.i.push(a, c, b, a, d, c);
      }
  }
}
// flat-sided things turned round an axis. prof: [[radius, y, colour], ...] from the bottom up
function lathe(M, { o, s = 1, tilt = [0, 0], prof, n = 6, bone }) {
  const [cx, sx, cz, sz] = [cos(tilt[0]), sin(tilt[0]), cos(tilt[1]), sin(tilt[1])],
    turn = ([x, y, z]) => {
      const X = x * cz - y * sz,
        Y = x * sz + y * cz;
      return [X, Y * cx - z * sx, Y * sx + z * cx];
    },
    at = (r, y, k) => {
      const a = ((k + 0.5) / n) * TAU;
      return [sin(a) * r * s, y * s, cos(a) * r * s];
    },
    P = (p) => turn(p).map((v, i) => v + o[i]);
  for (let i = 0; i < prof.length - 1; i++)
    for (let k = 0; k < n; k++) {
      const [r0, y0, c0] = prof[i],
        [r1, y1, c1] = prof[i + 1],
        a = at(r0, y0, k),
        b = at(r0, y0, k + 1),
        c = at(r1, y1, k + 1),
        d = at(r1, y1, k);
      const N = (q, j) => {
          // rounded, shared between rows, so the outline has no gaps
          const [u, w] = [prof[max(0, j - 1)], prof[min(prof.length - 1, j + 1)]],
            l = hypot(w[1] - u[1], w[0] - u[0]) || 1,
            h = hypot(q[0], q[2]) || 1,
            t = ((k + 1) / n) * TAU;
          return turn(
            norm(
              q[0] || q[2]
                ? [((q[0] / h) * (w[1] - u[1])) / l, (u[0] - w[0]) / l, ((q[2] / h) * (w[1] - u[1])) / l]
                : [sin(t) * 0.05, j ? 1 : -1, cos(t) * 0.05],
            ),
          );
        },
        id = [
          [a, c0, i],
          [b, c0, i],
          [c, c1, i + 1],
          [d, c1, i + 1],
        ].map(([q, col, j]) => put(M, P(q), N(q, j), col, { [bone]: 1 }));
      if (r0 > 1e-4) M.i.push(id[0], id[1], id[2]);
      if (r1 > 1e-4) M.i.push(id[0], id[2], id[3]);
    }
  return P;
}

/* ---------- the coat ---------- */
const PROF = [[0, 1.95], [0.6, 1.68], [1.5, 1.3], [2.5, 0.96], [3.5, 0.66], [4.3, 0.44], [4.8, 0.4], [5.4, 0.47], [5.95, 0.54], [6.35, 0.4], [6.6, 0.2]]; // prettier-ignore
const R = (y) => {
  let i = 0;
  while (i < PROF.length - 2 && y > PROF[i + 1][0]) i++;
  const [a, b] = [PROF[i], PROF[i + 1]];
  return mix(a[1], b[1], sat((y - a[0]) / (b[0] - a[0])));
};
const DRIP = [0.1, 0.62, 0.2, 0.36, 0.05, 0.5, 0.16, 0.7, 0.12, 0.3, 0.55, 0.08, 0.42, 0.18, 0.66, 0.1, 0.34];
const drip = (t, k = 1) => {
  // wax that ran and set: long rounded tongues
  const i = Math.floor(t),
    f = t - i;
  return DRIP[((i % DRIP.length) + DRIP.length) % DRIP.length] * k * sin(f * PI) ** 1.5;
};
const coatSkin = (x, y, z) => {
  const up = smooth(4.7, 5.5, y),
    low = smooth(4.5, 3.9, y),
    S = { [B.chest]: up, [B.spine]: (1 - up) * smooth(4.0, 4.9, y) * (1 - low), [B.pelvis]: (1 - up) * (1 - smooth(4.0, 4.9, y)) * (1 - low) };
  if (low > 0) {
    const a = abs(atan2(x, z)),
      back = smooth(1.1, 2.0, a),
      t = smooth(2.9, 1.7, y),
      side = y > 3.4 ? smooth(-0.12, 0.12, x) : x > 0 ? 1 : 0,
      soft = mix(side, 0.5, smooth(3.4, 4.3, y));
    for (const [k, w] of [
      [0, soft * (1 - back)],
      [1, (1 - soft) * (1 - back)],
      [2, soft * back],
      [3, (1 - soft) * back],
    ]) {
      S[B.coat[k]] = w * low * (1 - t);
      S[B.tail[k]] = w * low * t;
    }
  }
  return S;
};
function coat(M) {
  const top = 6.6,
    NU = 22, // columns on each side
    ROWS = [0, 0.03, 0.09, 0.16, 0.22, 0.29, 0.345, 0.4, 0.5, 0.61, 0.72, 0.83, 0.93, 1];
  for (const s of [1, -1]) {
    const nv = ROWS.length - 1,
      at = (u, v, deep = 1, inset = 0) => {
        const q = v * nv,
          i = min(nv - 1, Math.floor(q)),
          V = mix(ROWS[i], ROWS[i + 1], q - i),
          U = s > 0 ? u : 1 - u,
          open = mix(0.02, 0.36, smooth(4.5, 2.2, mix(top, 0.5, V))),
          vent = 0.1 * smooth(3.2, 1, mix(top, 0.5, V)),
          a = mix(open, PI - 0.01 - vent, U),
          hem = 0.86 - drip(U * 8.4 + (s > 0 ? 0 : 5.3), 1) + 0.25 * sin(U * PI),
          y = mix(top, hem, V),
          pleat = abs(((U * 5.5) % 1) * 2 - 1) - 0.45,
          r = R(y) - inset + pleat * 0.24 * deep * smooth(4.7, 1.2, y),
          flat = mix(1, 0.74, smooth(3.6, 5.4, y));
        return [sin(a) * r * s * mix(1, 1.12, smooth(5, 6, y)), y, cos(a) * r * flat - 0.12 * smooth(3, 0.6, y)];
      };
    sheet(M, {
      nu: NU,
      nv,
      at,
      lining: (u, v) => at(u, v, 0.55, 0.12),
      skin: coatSkin,
      colour: (u, v, inside) => {
        const U = s > 0 ? u : 1 - u,
          y = at(u, v)[1],
          pleat = abs(((U * 5.5) % 1) * 2 - 1);
        if (inside) return mixC(LINING, SOOT, smooth(3, 0.8, y)).map((q) => q * mix(1, 0.6, smooth(3, 5, y)));
        if (U < 0.03 && y < 6.3) return GOLD;
        let c = mixC(TALLOW, HONEY, smooth(5.2, 2.3, y) * 0.75);
        c = mixC(c, SOOT, smooth(2.0, 0.75, y));
        return c.map((q, i) => q * mix(1, [0.5, 0.34, 0.38][i], (1 - pleat) * smooth(4.8, 3.2, y)));
      },
    });
  }
}
const chestSkin = () => ({ [B.chest]: 1 });
function mantle(M) {
  for (const [y0, y1, r0, r1, n, k, cols, ph] of [
    [6.42, 5.35, 0.36, 0.98, 34, 0.75, [HONEY, lin(0xb8702c)], 2.4],
    [6.68, 5.85, 0.2, 0.86, 30, 0.6, [PALE, TALLOW], 0],
  ])
    sheet(M, {
      nu: n,
      nv: 4,
      thick: 0.06,
      skin: chestSkin,
      at: (u, v) => {
        const a = mix(0.1, TAU - 0.1, u),
          t = v ** 0.8,
          r = mix(r0, r1, sin(t * PI * 0.5)) + 0.05 * v * sin(u * 34);
        return [sin(a) * r * 1.06, mix(y0, y1, v * v * 0.55 + v * 0.45) - v ** 3 * drip(u * 11 + ph, k), cos(a) * r * 0.86 - 0.02];
      },
      colour: (u, v, inside) => (inside ? SOOT : mixC(cols[0], cols[1], v).map((q) => q * mix(1, 0.86, abs(sin(u * 17)) * v))),
    });
}
function collar(M) {
  sheet(M, {
    nu: 16,
    nv: 3,
    thick: 0.05,
    skin: (x, y) => ({ [B.chest]: 1 - 0.5 * smooth(6.6, 7.4, y), [B.neck1]: 0.5 * smooth(6.6, 7.4, y) }),
    at: (u, v) => {
      const a = mix(0.75, TAU - 0.75, u),
        up = 1 - v,
        r = mix(0.26, 0.74, up ** 1.5),
        h = 0.55 + 0.75 * sin(u * PI) ** 0.7 + 0.12 * abs(sin(u * 5 * PI));
      return [sin(a) * r * 1.1, 6.5 + up * h, cos(a) * r - 0.06];
    },
    colour: (u, v, inside) => (v < 0.05 ? GOLD : inside ? mixC(LINING, lin(0x2f7a78), 1 - v) : mixC(HONEY, TALLOW, 1 - v)),
  });
}

/* ---------- limbs ---------- */
function limbs(M) {
  const S = [0.55, 6.2],
    L = 1.35,
    G = GOLD,
    D = SLEEVE,
    D2 = lin(0x34656a),
    j = (a, b, t) => (s) => ({ [B[a][s]]: 1 - t, [B[b][s]]: t }),
    o = (a) => (s) => ({ [B[a][s]]: 1 }),
    X = (d) => S[0] + d,
    ring = (d, r, c, sk) => [X(d), S[1], 0, r, c, sk];
  // arms: a knob at every joint, gold thread wound round between
  tube(M, [
    ring(0, 0.16, D, o('up')), ring(L - 0.2, 0.12, D, o('up')), ring(L, 0.19, D2, j('up', 'mid', 0.5)), ring(L + 0.2, 0.115, D, o('mid')),
    ring(L + 0.5, 0.105, D, o('mid')), ring(L + 0.53, 0.145, G, o('mid')), ring(L + 0.62, 0.145, G, o('mid')), ring(L + 0.65, 0.105, D, o('mid')),
    ring(2 * L - 0.2, 0.1, D, o('mid')), ring(2 * L, 0.175, D2, j('mid', 'fore', 0.5)), ring(2 * L + 0.2, 0.1, D, o('fore')),
    ring(3 * L - 0.42, 0.09, D, o('fore')), ring(3 * L - 0.4, 0.15, G, o('fore')), ring(3 * L - 0.24, 0.17, G, o('fore')), ring(3 * L - 0.2, 0.08, PALE, o('fore')), ring(3 * L + 0.1, 0.075, PALE, j('fore', 'hand', 0.6)),
  ], 7, true); // prettier-ignore
  // legs
  const hip = [0.26, 4.1],
    K = 1.25,
    leg = (d, r, c, sk) => [hip[0], hip[1] - d, 0, r, c, sk];
  tube(M, [
    leg(-0.05, 0.17, D, o('thigh')), leg(K - 0.22, 0.13, D, o('thigh')), leg(K, 0.21, D2, j('thigh', 'shin', 0.5)), leg(K + 0.22, 0.125, D, o('shin')),
    leg(K + 0.55, 0.115, D, o('shin')), leg(K + 0.58, 0.155, G, o('shin')), leg(K + 0.67, 0.155, G, o('shin')), leg(K + 0.7, 0.115, D, o('shin')),
    leg(2 * K - 0.2, 0.11, D, o('shin')), leg(2 * K, 0.19, D2, j('shin', 'hock', 0.5)), leg(2 * K + 0.2, 0.11, D, o('hock')), leg(3 * K - 0.15, 0.09, D, o('hock')), leg(3 * K + 0.1, 0.1, D, j('hock', 'foot', 0.7)),
  ], 7, true); // prettier-ignore
  // neck: too many bones in it
  const nk = (y, r, c, t) => [0, y, 0, r, c, t < 1 ? { [B.neck1]: 1 - t, [B.neck2]: t } : { [B.neck2]: 2 - t, [B.head]: t - 1 }],
    rows = [];
  for (let i = 0; i < 6; i++) {
    const y = 6.45 + i * 0.2,
      t = smooth(6.8, 7.2, y) + smooth(7.35, 7.6, y);
    rows.push(nk(y, 0.105, D, t), nk(y + 0.1, 0.165, i % 2 ? D2 : HONEY, t));
  }
  tube(M, rows, 7);
  // sleeves: a bell of wax with a ragged lip
  for (const s of [1, -1])
    sheet(M, {
      nu: 16,
      nv: 4,
      thick: 0.05,
      skin: () => ({ [B.up[s > 0 ? 0 : 1]]: 1 }),
      at: (u, v) => {
        const a = u * TAU * -s,
          r = mix(0.2, 0.42, v ** 1.6),
          under = max(0, -cos(a)); // the lower edge hangs
        return [s * (S[0] - 0.12 + v * (1.12 + drip(u * 7, 0.28))), S[1] + cos(a) * r - under * v * v * 0.42, sin(a) * r];
      },
      colour: (u, v, inside) => (inside ? SOOT : v > 0.9 ? lin(0xb8702c) : mixC(PALE, HONEY, v * 0.8)),
    });
}
const arm = (o) => ({ mirror: true, ...o }),
  WAX = 0xfff0cc,
  W0 = 0.55 + 1.35 * 3; // the wrist
const hands = {
  cell: 0.017, tris: 760, span: 6.2, center: [0, 6.2, 0], ao: 0.5, soft: 0.02, slack: 0.05,
  prims: [
    ell(0.23, 0.07, 0.15, arm({ p: [W0 + 0.2, 6.2, 0], color: WAX, bone: B.hand })),
    cap([W0 - 0.05, 6.2, 0], [W0 + 0.12, 6.2, 0], 0.075, 0.08, arm({ color: WAX, bone: B.hand, k: 0.05 })),
    ...[[-0.13, 0.62], [-0.045, 0.8], [0.045, 0.82], [0.13, 0.68]].flatMap(([z, l]) => [
      cap([W0 + 0.34, 6.2, z], [W0 + 0.36 + l * 0.5, 6.23, z * 1.5], 0.046, 0.044, arm({ color: WAX, bone: B.finger, k: 0.02 })),
      cap([W0 + 0.36 + l * 0.5, 6.23, z * 1.5], [W0 + 0.36 + l, 6.17, z * 1.75], 0.05, 0.02, arm({ color: [0xffd98c, 0x7a3a20], bone: B.finger, k: 0.012 })),
    ]),
    cap([W0 + 0.1, 6.18, 0.1], [W0 + 0.34, 6.15, 0.3], 0.05, 0.042, arm({ color: WAX, bone: B.hand, k: 0.03 })),
    cap([W0 + 0.34, 6.15, 0.3], [W0 + 0.62, 6.13, 0.36], 0.042, 0.018, arm({ color: [0xffd98c, 0x7a3a20], bone: B.hand, k: 0.012 })),
  ],
}; // prettier-ignore
const shoes = {
  cell: 0.026, tris: 300, span: 1.4, center: [0, 0.3, 0.3], ao: 0.4,
  prims: [
    cap([0.26, 0.13, -0.16], [0.27, 0.1, 0.5], 0.15, 0.1, arm({ color: 0x2c2036, bone: B.foot })),
    cap([0.27, 0.1, 0.5], [0.28, 0.16, 0.92], 0.1, 0.05, arm({ color: 0x2c2036, bone: B.foot, k: 0.05 })),
    cap([0.28, 0.16, 0.92], [0.28, 0.42, 1.02], 0.05, 0.03, arm({ color: 0xf0b440, bone: B.foot, k: 0.03 })),
    cap([0.26, 0.2, -0.08], [0.26, 0.4, 0], 0.13, 0.13, arm({ color: 0x2c2036, bone: B.foot, k: 0.06 })),
  ],
}; // prettier-ignore

/* ---------- lanterns ---------- */
const HOT = lin(0xffdc8c),
  FLAME = lin(0xff9a24),
  DEEP = lin(0xd8480c),
  BLACK = [0.012, 0.004, 0.02];
function lantern(o, s, bone, tilt = [0, 0], eye = true) {
  lathe(body, { o, s, tilt, bone, prof: [[0, -0.98, VERD], [0.07, -0.86, GOLD], [0.05, -0.74, GOLD], [0.34, -0.62, VERD], [0.44, -0.52, VERD2], [0.4, -0.46, VERD]] }); // prettier-ignore
  lathe(body, { o, s, tilt, bone, prof: [[0.36, 0.46, SOOT], [0.56, 0.44, VERD2], [0.52, 0.54, VERD], [0.24, 0.8, VERD], [0.1, 0.86, GOLD], [0.13, 0.97, GOLD], [0, 1.06, GOLD]] }); // prettier-ignore
  const P = lathe(glow, { o, s, tilt, bone, prof: [[0.36, -0.5, FLAME], [0.41, -0.18, HOT], [0.41, 0.16, HOT], [0.37, 0.48, DEEP]] }); // prettier-ignore
  // the bars, one at each corner
  for (let k = 0; k < 6; k++) {
    const a = ((k + 0.5) / 6) * TAU,
      q = (r, y, d) => P([sin(a + d) * r * s, y * s, cos(a + d) * r * s]),
      n = sub(q(1, 0, 0), q(0, 0, 0)),
      id = [
        [0.4, -0.5, -0.07], [0.46, -0.5, 0], [0.4, -0.5, 0.07], [0.4, 0.48, -0.07], [0.46, 0.48, 0], [0.4, 0.48, 0.07],
      ].map((v) => put(body, q(...v), n, VERD, { [bone]: 1 })); // prettier-ignore
    body.i.push(id[0], id[1], id[4], id[0], id[4], id[3], id[1], id[2], id[5], id[1], id[5], id[4]);
  }
  if (eye) {
    // a pupil, for when it stops pretending: a dark spindle just outside the front pane
    const id = [[0, 0.36, 0.38], [-0.085, 0, 0.4], [0, 0, 0.45], [0.085, 0, 0.4], [0, -0.36, 0.38]].map((v) => put(second, P(v.map((q) => q * s)), [0, 0, 1], BLACK, { [bone]: 1 })); // prettier-ignore
    second.i.push(id[0], id[1], id[2], id[0], id[2], id[3], id[1], id[4], id[2], id[2], id[4], id[3]);
  }
}
const flame = (M, o, s, bone, tilt) =>
  lathe(M, { o, s, bone, tilt, n: 5, prof: [[0, -0.1, DEEP], [0.34, 0.25, FLAME], [0.24, 0.62, HOT], [0, 1.3, HOT]] }); // prettier-ignore

const body = build([hands, shoes]),
  glow = empty(),
  second = empty(); // what only shows once it opens
const bodyFrom = body.i.length / 3;
coat(body);
mantle(body);
collar(body);
limbs(body);
console.log('hands', bodyFrom, 'cloth and limbs', body.i.length / 3 - bodyFrom);

// the face: one big lantern and six smaller ones bunched round it, none of them level
const HUB = [0, 7.75, 0.1];
lantern([0, 7.72, 0.52], 0.86, B.head);
[
  [-0.62, 0.38, 0.3, 0.56, 0.1],
  [0.6, 0.46, 0.2, 0.62, -0.12],
  [0.74, -0.24, 0.28, 0.52, 0.14],
  [0.34, -0.8, 0.46, 0.46, -0.08],
  [-0.36, -0.78, 0.36, 0.56, 0.06],
  [-0.78, -0.2, 0.22, 0.48, -0.14],
].forEach(([x, y, z, s, t], i) => lantern([HUB[0] + x, HUB[1] + y, HUB[2] + z], s, B.lamp + i, [0.05, t]));

// the hat is a candle snuffer, tipped back
const hatAt = (M) => {
  const N = 9,
    rows = [[0.5, 0], [0.62, 0.06], [0.6, 0.16], [0.47, 0.22], [0.4, 0.55], [0.31, 0.95], [0.2, 1.4], [0.1, 1.85], [0.05, 2.1]], // prettier-ignore
    tilt = -0.62;
  tube(M, rows.map(([r, h], i) => {
    const bend = 0.16 * max(0, h - 0.5) ** 2;
    return [bend * 0.5, 8.42 + cos(tilt) * h - bend * 0.5, -0.02 + sin(tilt) * h - bend * 0.55, r, i < 3 ? (i === 1 ? VERD2 : VERD) : i === 3 ? GOLD : mixC(lin(0x2c6a66), VERD, h / 2.1), { [B.hat]: 1 }];
  }), N); // prettier-ignore
  // its little ring handle
  const top = [0.2, 10.1, -1.5];
  tube(M, Array.from({ length: 9 }, (_, k) => {
    const a = (k / 8) * TAU;
    return [top[0], top[1] + cos(a) * 0.19, top[2] - 0.05 + sin(a) * 0.19, 0.045, GOLD, { [B.hat]: 1 }];
  }), 4); // prettier-ignore
};
hatAt(body);

// candle ends stuck to its shoulders
for (const [x, y, z, h, r] of [
  [0.52, 6.32, 0.22, 0.5, 0.1],
  [0.74, 6.1, -0.04, 0.32, 0.12],
  [0.4, 6.4, -0.34, 0.62, 0.09],
  [-0.5, 6.32, 0.26, 0.34, 0.11],
  [-0.72, 6.12, 0.02, 0.56, 0.1],
  [-0.42, 6.38, -0.32, 0.4, 0.1],
]) {
  lathe(body, { o: [x, y, z], n: 6, bone: B.chest, prof: [[r * 1.5, -0.12, TALLOW], [r, 0.08, PALE], [r * 0.95, h, PALE], [r * 0.5, h - 0.03, HONEY], [0, h, SOOT]] }); // prettier-ignore
  flame(glow, [x, y + h + 0.03, z], 0.24, B.chest);
}
// second face: its fingers catch, and a fire stands up where the hat was
for (const s of [0, 1])
  for (const [z, l] of [
    [-0.13, 0.62],
    [-0.045, 0.8],
    [0.045, 0.82],
    [0.13, 0.68],
  ])
    // prettier-ignore
    flame(second, [(s ? -1 : 1) * (W0 + 0.36 + l), 6.19, z * 1.75], 0.17, B.finger[s], [0, s ? PI / 2 : -PI / 2]);
flame(second, [0, 8.4, 0], 0.95, B.head, [-0.35, 0]);
flame(second, [0.34, 8.3, -0.06], 0.6, B.head, [-0.3, -0.45]);
flame(second, [-0.36, 8.3, -0.06], 0.68, B.head, [-0.3, 0.4]);

/* ---------- the pole, standing alone at z = -4 ---------- */
{
  const Z = -4,
    H = 8.4,
    P = (y, r, c) => [0, y, Z, r, c, { [B.pole]: 1 }],
    rows = [P(0, 0.02, GOLD), P(0.1, 0.09, GOLD), P(0.42, 0.075, GOLD), P(0.45, 0.06, VERD)];
  for (const y of [2.2, 3.4, 4.6, 5.8, 7]) rows.push(P(y, 0.058, VERD), P(y + 0.03, 0.1, GOLD), P(y + 0.12, 0.1, GOLD), P(y + 0.15, 0.056, VERD));
  rows.push(P(H - 0.5, 0.06, VERD2));
  // the crook
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * 3.9;
    rows.push([0, H + sin(a) * 0.62, Z + 0.62 - cos(a) * 0.62, mix(0.065, 0.03, i / 8), mixC(VERD2, GOLD, i / 8), { [B.pole]: 1 }]);
  }
  tube(body, rows, 6);
  // a barb, for pulling down what will not come
  tube(body, [[0, H - 0.35, Z, 0.055, GOLD, { [B.pole]: 1 }], [0, H - 0.05, Z - 0.42, 0.05, GOLD, { [B.pole]: 1 }], [0, H + 0.42, Z - 0.6, 0.01, HOT, { [B.pole]: 1 }]], 5); // prettier-ignore
  // chain and lantern
  tube(body, [[0, H + 0.62, Z + 0.62, 0.03, GOLD, { [B.hook]: 1 }], [0, H + 0.1, Z + 0.62, 0.03, GOLD, { [B.hook]: 1 }]], 4); // prettier-ignore
  lantern([0, H - 0.5, Z + 0.62], 0.6, B.hook, [0, 0], false);
}
console.log('body', body.i.length / 3, 'glow', glow.i.length / 3, 'second', second.i.length / 3);
sculpt('boss_lamp', { body, glow, second }, { skinned: true });
