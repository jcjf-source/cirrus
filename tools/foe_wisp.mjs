// The Lumen Wisp, sculpted to its turnaround (concept-art/mobs/turnarounds/turnaround_01_lumen_wisp.jpg) and painted with it. Writes js/mesh/foe_wisp.js
// A flame in an armillary cage, and six porcelain wings that broke and were mended with gold. The one of tools/wisp.mjs stands in until this has come.
// Still rigid pieces, because a crowd of these is drawn instanced (js/swarm.js): the cage, the rings that turn inside it, a side of wings.
// First: python pages.py wisp. Places on it are in the painting's pixels, seen from in front; K metres each.
import { finish, save } from './gear.mjs';
import { Raw, rgb, add, sub, unit, cross, dot, sin, cos, PI, abs, min, max, hypot, TAU } from './raw.mjs';

const K = 0.00212, MID = [555, 770];
// what colour the pieces are when it breaks
const TONE = { china: rgb(0xe8e0d2), gold: rgb(0x9a7436), iron: rgb(0x3c3e44) };
// Raw, that also remembers where in the painting everything lies: `to` is where the next vertex does
class Laid extends Raw {
  at = [];
  to = null;
  v(...a) {
    this.at.push(this.to);
    return super.v(...a);
  }
  quad(P, N, uv, view, c) {
    const q = P.map((p, i) => ((this.to = { view, f: uv[i], c }), this.v(p, Array.isArray(N[0]) ? N[i] : N, 0x808080)));
    this.t(q[0], q[1], q[2]);
    this.t(q[0], q[2], q[3]);
  }
  // cut out of the painting: middle, how far to its side and up, box seen
  card(o, X, Y, view, [l, t, r, b]) {
    this.quad([[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([i, j]) => add(add(o, X, i), Y, j)), unit(cross(X, Y)), [[l, t], [r, t], [r, b], [l, b]], view, TONE.gold);
  }
  // turned on a lathe that stands upright: [radius, height] from the top. uv(k, i): where step i lies, k of the way round
  turned(o, S, k, view, uv, c) {
    const g = S.map(([r, y], i) => Array.from({ length: k + 1 }, (_, j) => {
      const a = (j / k) * TAU, [r0, y0] = S[max(0, i - 1)], [r1, y1] = S[min(S.length - 1, i + 1)], l = hypot(r1 - r0, y1 - y0) || 1;
      this.to = { view, f: uv(j / k, i), c };
      return this.v(add(o, [sin(a) * r, y, cos(a) * r]), [sin(a) * (y0 - y1) / l, (r1 - r0) / l, cos(a) * (y0 - y1) / l], 0x808080);
    }));
    for (let i = 1; i < S.length; i++) for (let j = 0; j < k; j++) {
      this.t(g[i - 1][j], g[i - 1][j + 1], g[i][j + 1]);
      this.t(g[i - 1][j], g[i][j + 1], g[i][j]);
    }
  }
  // a point of gold or iron, four-sided
  spike(a, b, w, view = 'worn', c = TONE.gold, from = [-20, 0], to = [20, 14]) {
    const d = unit(sub(b, a)), s = unit(cross(d, abs(d[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0])), f = cross(d, s), R = (q) => add(add(a, s, cos(q) * w), f, sin(q) * w);
    for (let i = 0; i < 4; i++) {
      const q = (i / 4) * TAU, n = add(s.map((v) => v * cos(q + PI / 4)), f, sin(q + PI / 4)), P = [R(q), R(q + TAU / 4), b], F = [from, [to[0], from[1]], to];
      this.t(...P.map((p, j) => ((this.to = { view, f: F[j], c }), this.v(p, n, 0x808080))));
    }
  }
  part(name, cut) {
    return { name, raw: this.mesh, art: (x, y, z, n, v) => this.at[v], cut };
  }
}

/* ---------- the cage ---------- */
// lying flat, then tipped towards you, rolled, and turned
const plane = (tip, roll, turn = 0) => (a, r, h) => {
  const p = [sin(a) * r, h, cos(a) * r],
    q = [p[0], p[1] * cos(tip) - p[2] * sin(tip), p[1] * sin(tip) + p[2] * cos(tip)],
    k = [q[0] * cos(roll) - q[1] * sin(roll), q[0] * sin(roll) + q[1] * cos(roll), q[2]];
  return [k[0] * cos(turn) + k[2] * sin(turn), k[1], -k[0] * sin(turn) + k[2] * cos(turn)];
};
const cage = new Laid(), hung = new Laid(), spin = new Laid();
const N = 36, REPS = 6; // the engraving is laid back and forth, so that it meets itself
const hoop = (F, r0, r1, h) => {
  const up = unit(sub(F(0, r0, 1), F(0, r0, 0))), W = 21;
  for (const [A, B, side, view, x] of [[[r0, h], [r1, h], 1, 'band', 139], [[r1, h], [r1, -h], 0, 'band', 139], [[r1, -h], [r0, -h], -1, 'band', 139], [[r0, -h], [r0, h], 2, 'worn', 28]]) {
    const g = [];
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * TAU, out = unit(F(a, 1, 0)), n = side === 1 ? up : side === -1 ? up.map((v) => -v) : side ? out.map((v) => -v) : out,
        u = (abs((((i / N) * REPS) % 2) - 1) * 2 - 1) * x;
      [A, B].forEach(([r, y], k) => ((cage.to = { view, f: [u, (k * 2 - 1) * (W - 1)], c: TONE.gold }), g.push(cage.v(F(a, r, y), n, 0x808080))));
    }
    for (let i = 0; i < N; i++) { const q = i * 2; cage.t(g[q], g[q + 1], g[q + 3]); cage.t(g[q], g[q + 3], g[q + 2]); }
  }
};
const UP = plane(PI / 2, 0, 0.8), FALL = plane(0.5, -0.33), RISE = plane(0.5, 0.33);
const R0 = 0.492, R1 = 0.57, H = 0.034;
hoop(UP, R0, R1, H);
hoop(FALL, R0 - 0.004, R1 - 0.008, H - 0.002);
hoop(RISE, R0 + 0.002, R1 + 0.004, H + 0.002);
const up = (F) => unit(sub(F(0, 1, 1), F(0, 1, 0))), RM = (R0 + R1) / 2;
// black iron round a hoop, riveted. o: which way out from the middle; Y: the way across the hoop
const clasp = (O, Y, w = 0.05, l = 0.052) => {
  const Z = unit(O), y = unit(sub(Y, Z.map((v) => v * dot(Y, Z)))), X = cross(y, Z), o = Z.map((v) => v * RM), B = [1925, 763], fx = 21, fy = 16, e = 0.012, d = (R1 - R0) / 2 + 0.012;
  const c = (i, j, k, s = 1) => add(add(add(o, X, i * l * s), y, j * w * s), Z, k), SQ = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  // its face, bevelled, and four sides
  cage.quad(SQ.map(([i, j]) => c(i, j, d, 0.86)), Z, SQ.map(([i, j]) => [B[0] + i * fx, B[1] - j * fy]), 'clasp', TONE.iron);
  SQ.forEach((p, i) => {
    const q = SQ[(i + 1) % 4], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], n = add(X.map((v) => v * m[0]), y, m[1]), uv = [[-21, -15], [21, -15], [21, -10], [-21, -10]].map(([a, b]) => [B[0] + a, B[1] + b]);
    cage.quad([c(...p, d, 0.86), c(...q, d, 0.86), c(...q, d - e), c(...p, d - e)], unit(add(n, Z)), uv, 'clasp', TONE.iron);
    cage.quad([c(...p, d - e), c(...q, d - e), c(...q, -d), c(...p, -d)], n, [[-20, 15], [20, 15], [20, 11], [-20, 11]].map(([a, b]) => [B[0] + a, B[1] + b]), 'clasp', TONE.iron);
  });
  return { o, X, y, Z, d };
};
// where two hoops cross, they are clasped
const meet = (A, B) => unit(cross(up(A), up(B)));
for (const F of [FALL, RISE]) for (const s of [1, -1]) {
  const at = meet(UP, F).map((v) => v * s), { o, Z, y, d } = clasp(at, up(UP), 0.052, 0.058), T = unit(cross(up(UP), Z));
  // forged to a point above and below, with a thorn of gold through it
  if (at[2] > 0) for (const q of [1, -1]) cage.spike(add(add(o, T, 0.05 * q), Z, d * 0.6), add(add(o, T, 0.135 * q), Z, d * 0.7), 0.026, 'clasp', TONE.iron, [1906, 750], [1944, 758]);
  cage.spike(add(o, Z, d - 0.004), add(o, Z, d + 0.075), 0.019);
}
// arrows through the shoulders of the tall one
for (const a of [0.62, -0.62]) {
  const at = UP(PI + a, 1, 0), { o, Z, d } = clasp(at, up(UP));
  cage.spike(add(o, Z, d - 0.004), add(o, Z, d + 0.07), 0.02);
  cage.spike(add(o, Z, -d + 0.01), add(o, Z, -0.2), 0.012);
}
// chains, and what hangs from them: a wheel for the wind, a plumb and a diamond
const chain = (o, l) => {
  for (const X of [[0.021, 0, 0], [0, 0, 0.021]]) hung.card(add(o, [0, -l / 2, 0]), X, [0, l / 2, 0], 'chain', [1172, 1022 - min(118, l / K), 1193, 1022]);
};
const plumb = (o, s = 1) => cage.turned(o, [[0.004, 0.012], [0.02 * s, -0.045 * s], [0.027 * s, -0.062 * s], [0.02 * s, -0.076 * s], [0, -0.17 * s]], 5, 'spear', (k, i) => [715 + (abs(k * 2 - 1) * 2 - 1) * [2, 9, 13, 9, 1][i], [978, 992, 1002, 1009, 1046][i]], TONE.gold);
{
  const drop = (F, a) => { const { o } = clasp(F(a, 1, 0), up(F)); return add(o, [0, -0.05, 0]); };
  let o = drop(RISE, -0.74);
  chain(o, 0.23);
  o = add(o, [0, -0.23 - 0.062, 0]);
  const D = unit([0.35, 0, 1]), X = [D[2] * 0.079, 0, -D[0] * 0.079], RW = 0.055;
  for (const s of [1, -1]) hung.card(add(o, D, 0.007 * s), X.map((v) => v * s), [0, 0.066, 0], 'wheel', s > 0 ? [366, 1032, 440, 1094] : [440, 1032, 366, 1094]);
  { // its rim
    const g = [];
    for (let i = 0; i <= 12; i++) { const a = (i / 12) * TAU, n = add(unit(X).map((v) => v * cos(a)), [0, 1, 0], sin(a)); for (const s of [1, -1]) { cage.to = { view: 'worn', f: [i * 2, s * 12], c: TONE.gold }; g.push(cage.v(add(add(o, n, RW), D, s * 0.0075), n, 0x808080)); } }
    for (let i = 0; i < 12; i++) { const q = i * 2; cage.t(g[q], g[q + 1], g[q + 3]); cage.t(g[q], g[q + 3], g[q + 2]); }
  }
  cage.spike(add(o, [0, -0.06, 0]), add(o, [0, -0.13, 0]), 0.015);
  o = drop(RISE, 0.72);
  chain(o, 0.27);
  plumb(add(o, [0, -0.27, 0]));
  o = add(FALL(-0.95, RM, 0), [0, -0.03, 0]);
  chain(o, 0.09);
  for (const X of [[0.026, 0, 0], [0, 0, 0.026]]) hung.card(add(o, [0, -0.165, 0]), X, [0, 0.09, 0], 'diamond', [340, 940, 364, 1024]);
}
// the scrolled foot under it all, and what is left of two more
{
  const o = [0, -R1, 0], D = unit([sin(0.8), 0, cos(0.8)]), X = [D[2] * 0.105, 0, -D[0] * 0.105];
  for (const [d, x] of [[D, X], [[-X[0] / 0.105, 0, -X[2] / 0.105], D.map((v) => v * 0.105)]]) for (const s of [1, -1]) hung.card(add(add(o, d, 0.01 * s), [0, -0.054, 0]), x.map((v) => v * s), [0, 0.066, 0], 'foot', s > 0 ? [508, 1032, 602, 1092] : [602, 1032, 508, 1092]);
  cage.turned(o, [[0.03, 0.01], [0.02, -0.05], [0.03, -0.1], [0.014, -0.118], [0.028, -0.142], [0.021, -0.16], [0, -0.255]], 6, 'point', (k, i) => [556 + (abs(k * 2 - 1) * 2 - 1) * [8, 7, 9, 5, 10, 7, 0][i], [1074, 1078, 1082, 1090, 1101, 1107, 1134][i]], TONE.gold);
  for (const s of [1, -1]) { const p = UP(s * 0.62, R1 + 0.022, 0), q = unit([p[0], 0, p[2]]); hung.card(p, q.map((v) => v * -0.045), [0, 0.052, 0], 'curl', [442, 978, 480, 1024]); }
}

/* ---------- the rings inside, each with a bead on it ---------- */
const bead = (o, r) => spin.turned(o, [[0, r], [r * 0.8, r * 0.6], [r, 0], [r * 0.8, -r * 0.6], [0, -r]], 5, 'worn', (k, i) => [k * 40 - 20, [-5, -8, 0, 6, 9][i]], TONE.gold);
for (const [d, r, w, a] of [[[1, 0.1, 0.25], 0.43, 0.0135, 1.2], [[0.25, 0.2, 1], 0.395, 0.0125, 2.6], [[0.3, 1, -0.35], 0.36, 0.0115, 4.4]]) {
  const D = unit(d), s = unit(cross(D, abs(D[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0])), f = cross(D, s), n = 24, g = [];
  for (let i = 0; i <= n; i++) {
    const q = (i / n) * TAU, O = add(s.map((v) => v * cos(q)), f, sin(q));
    for (let j = 0; j <= 3; j++) { const b = (j / 3) * TAU, m = add(O.map((v) => v * cos(b)), D, sin(b)); spin.to = { view: 'worn', f: [(i % 12) * 4 - 22, [-10, 14, 4, -10][j]], c: TONE.gold }; g.push(spin.v(add(O.map((v) => v * r), m, w), m, 0x808080)); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const p = i * 4 + j; spin.t(g[p], g[p + 1], g[p + 5]); spin.t(g[p], g[p + 5], g[p + 4]); }
  bead(add(s.map((v) => v * cos(a) * r), f, sin(a) * r), 0.032);
}

/* ---------- the wings ---------- */
// js/wisp.js leans them back by half a radian: they are laid out as they are seen then, and turned forward again here
const LEAN = 0.5;
// name: { root, how far it sweeps back and leans, its arm as [x, y, half as thick], feathers from the front of the wing as [tip, root, half as wide] }
const WINGS = {
  great: {
    root: [335, 720], z: -0.15, sweep: 0.55, lean: 0.25,
    arm: [[372, 724, 9], [352, 724, 17], [326, 715, 20], [305, 690, 19], [288, 640, 17], [268, 603, 13], [238, 578, 7], [213, 556, 2]],
    knob: 334,
    rows: [
      { z: 0, n: 3, f: [[[60, 474], [226, 588], 24], [[42, 536], [232, 606], 26], [[66, 603], [240, 632], 24], [[100, 654], [246, 652], 21], [[133, 694], [256, 668], 20], [[185, 728], [270, 676], 20], [[196, 754], [280, 690], 20], [[210, 779], [290, 700], 19], [[234, 796], [299, 702], 19], [[264, 803], [309, 706], 18], [[292, 804], [318, 708], 17], [[315, 805], [328, 712], 16], [[336, 792], [338, 718], 14]] },
      { z: 0.017, n: 2, f: [[[180, 566], [262, 606], 20], [[182, 606], [270, 632], 20], [[192, 634], [276, 652], 18], [[204, 660], [284, 668], 18], [[228, 688], [292, 684], 18], [[248, 720], [302, 692], 18], [[262, 746], [312, 700], 17], [[288, 762], [322, 706], 17], [[312, 766], [332, 712], 15]] },
    ],
  },
  crown: {
    root: [420, 640], z: -0.34, sweep: 0.4, lean: 0.3,
    arm: [[428, 656, 9], [418, 612, 13], [408, 570, 14], [406, 528, 12], [394, 496, 8], [385, 468, 2]],
    knob: 416, low: 596,
    rows: [
      { z: 0, n: 3, f: [[[319, 385], [392, 506], 15], [[304, 427], [392, 520], 17], [[307, 474], [394, 536], 17], [[321, 512], [396, 552], 16], [[339, 540], [398, 562], 15], [[348, 566], [400, 574], 14], [[352, 592], [404, 582], 14], [[362, 606], [408, 588], 13], [[373, 622], [412, 594], 13], [[390, 627], [416, 598], 12]] },
      { z: 0.014, n: 2, f: [[[370, 470], [402, 530], 11], [[368, 502], [404, 548], 13], [[366, 530], [406, 566], 13], [[374, 556], [408, 580], 12], [[384, 580], [412, 590], 12]] },
    ],
  },
  low: {
    root: [335, 885], z: -0.16, sweep: 0.5, lean: 0.12,
    arm: [[372, 862, 8], [352, 864, 14], [322, 872, 15], [290, 878, 14], [255, 868, 12], [225, 880, 8], [186, 892, 2]],
    knob: 318,
    rows: [
      { z: 0, n: 3, f: [[[76, 992], [240, 884], 18], [[116, 1024], [252, 890], 19], [[170, 1024], [264, 894], 18], [[214, 1008], [276, 896], 17], [[248, 986], [288, 894], 17], [[284, 972], [299, 892], 16], [[309, 974], [310, 890], 16], [[331, 968], [322, 888], 15], [[353, 952], [334, 884], 15]] },
      { z: 0.015, n: 2, f: [[[190, 926], [250, 876], 15], [[212, 932], [266, 884], 15], [[238, 936], [280, 888], 15], [[264, 938], [293, 888], 15], [[300, 940], [306, 888], 15], [[334, 934], [322, 884], 14]] },
    ],
  },
};
const side = (s) => {
  const china = new Laid(), arms = new Laid();
  for (const [view, W] of Object.entries(WINGS)) {
    // from the painting's pixels, and metres off its face, to the wing's own space
    const at = (x, y, z) => {
      const d = (W.root[0] - x) * K, X = (MID[0] - x) * K, Y = (MID[1] - y) * K, Z = W.z - W.sweep * (d + 0.35 * d * abs(d)) - W.lean * (W.root[1] - y) * K + z;
      return [s * X, Y * cos(LEAN) - Z * sin(LEAN), Y * sin(LEAN) + Z * cos(LEAN)];
    };
    for (const { z, n, f } of W.rows) f.forEach(([tip, base, w], i) => {
      const dx = tip[0] - base[0], dy = tip[1] - base[1], l = hypot(dx, dy), nx = -dy / l, ny = dx / l,
        wide = (u) => w * (u < 0.55 ? 0.72 + 0.28 * (u / 0.55) : 1 - 0.62 * ((u - 0.55) / 0.45) ** 2.4),
        // laid like tiles, each with a rib along its middle, and curling back at the tip
        P = (u, v) => { const k = wide(u) * v, x = base[0] + dx * u + nx * k, y = base[1] + dy * u + ny * k; return [x, y, z + 0.0075 * (1 - v * v) * (1 - 0.6 * u) + 0.0065 * v - 0.0016 * i - 0.022 * u * u]; },
        g = [];
      for (let r = 0; r <= n; r++) for (const v of [-1, 0, 1]) {
        const u = r / n, e = 0.02, q = P(u, v), D = (a, b) => sub(at(...a), at(...b));
        let m = unit(cross(D(P(u, min(1, v + e)), P(u, max(-1, v - e))), D(P(u + e, v), P(u - e, v))));
        if (m[2] < 0) m = m.map((k) => -k);
        china.to = { view, f: [q[0], q[1]], c: TONE.china };
        g.push(china.v(at(...q), m, 0x808080));
      }
      for (let r = 0; r < n; r++) for (const j of [0, 1]) { const a = r * 3 + j; china.t(g[a], g[a + 1], g[a + 4]); china.t(g[a], g[a + 4], g[a + 3]); }
    });
    // the arm: round, so that there is something to them from above and from the side
    const A = W.arm, k = 5, g = [];
    A.forEach(([x, y, r], i) => {
      const a = A[max(0, i - 1)], b = A[min(A.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
      for (let j = 0; j <= k; j++) {
        const q = (j / k) * TAU, c = cos(q), h = sin(q), X = x + nx * r * c, Y = y + ny * r * c, o = at(X, Y, 0.008 + r * K * 0.95 * h), m = at(x, y, 0.008);
        arms.to = { view, f: [min(W.knob, x + nx * r * c * 0.8), min(W.low ?? 9999, y + ny * r * c * 0.8)], c: TONE.china };
        g.push(arms.v(o, sub(o, m), 0x808080));
      }
    });
    for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < k; j++) { const p = i * (k + 1) + j; arms.t(g[p], g[p + 1], g[p + k + 2]); arms.t(g[p], g[p + k + 2], g[p + k + 1]); }
    // and closed where it takes hold of the hoop
    arms.to = { view, f: [min(W.knob, A[0][0]), min(W.low ?? 9999, A[0][1])], c: TONE.china };
    const e = arms.v(at(A[0][0] + 5, A[0][1], 0.008), sub(at(A[0][0], A[0][1], 0), at(A[1][0], A[1][1], 0)), 0x808080);
    for (let j = 0; j < k; j++) arms.t(e, g[j], g[j + 1]);
  }
  return [china.part('feathers', 1), arms.part('arms')];
};
const out = {}, t = Date.now();
for (const [k, parts] of Object.entries({ cage: [cage.part('cage'), hung.part('hung', 1)], spin: [spin.part('spin')], right: side(1), left: side(-1) })) {
  const [o, M] = finish('wisp', parts, false, (a) => a.c);
  out[k] = o;
  if (k === 'cage') o.solid = cage.mesh.i.length; // what comes after is only cut out: it does not break (js/wisp.js)
  console.log(k, M.i.length / 3, 'triangles');
}
save('foe_wisp', out, t);
