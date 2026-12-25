// The gladiator's own armour, after concept-art/hero/gladiator_01_turnaround_sleek.jpg: a close round helm with a pointed visor, one
// domed plate to each shoulder, a smooth engraved breastplate, a high belt, and a split, torn waistcloth under the tassets. The torn
// mantle on his shoulders is not here: it is real cloth, in js/hero.js. S is a palette as in tools/armour.mjs.
import { ell, cap, box, tor, cyl, field, place, solid } from './sculpt.mjs';
import { Raw, mix as blend, shade } from './raw.mjs';
import { BONES as B, FRAMES, SIZE } from '../js/herorig.js';
import * as K from './armour.mjs';
const { A, W, Y, HP, TC, SIDES, R_L, BLACK, LEATHER, MAIL, STRAP, bump, clamp, crackUV, cut, eachLeg, grow, handF, headPart, inHips, inTorso, leafUV, mix, only, spine, step, two, wheelUV } = K;
const { max, min, abs, hypot, sin, cos, atan2, PI, floor } = Math;

// a plate and the bronze along its edge: D is the solid, E the outline (both negative inside), w half the width of the edge
const edged = (D, E, o, trim, range, w = 0.005, up = 0.004) => [
  field((x, y, z) => max(D(x, y, z), E(x, y, z)), range, o),
  field((x, y, z) => max(D(x, y, z) - up, abs(E(x, y, z) + w * 0.6) - w, -D(x, y, z) - 0.012), range, trim),
];
const trimW = (S) => (S.n ? 1 : 0.8);

/* ==================== HELM: around the neck joint ==================== */
const skullD = ell(0.124, 0.146, 0.15, {
  p: [0, 0.16, -0.022],
  // flutes run back over it, either side of the crest
  disp: (x, y, z) => 0.0045 * (bump(abs(x) - 0.05 * Math.sqrt(max(0, 1 - ((z * 0.9) / 0.16) ** 2)) - 0.004, 0.006) * step(0.02, 0.08, y) - 0),
}).dist;
// the back of it comes straight down to the neck and turns out a little at the bottom
const napeD = (x, y, z) => (hypot(x / 0.86, z + 0.022) - 0.143 - 0.018 * step(0.085, 0.045, y)) * 0.9;
const LIP = 0.052;
const helmD = (x, y, z) => (y > 0.16 ? skullD(x, y, z) : max(min(skullD(x, y, z), max(napeD(x, y, z), y - 0.17)), -1));
// The visor: at every height the same pointed arch, from one temple round the prow to the other.
const prowAt = (y) => (y < 0.135 ? mix(0.15, 0.19, step(-0.05, 0.135, y)) : mix(0.19, 0.118, clamp((y - 0.135) / 0.15))),
  visorD = (x, y, z) => {
    const f = prowAt(y) + 0.03,
      q = abs(x) / (0.142 - 0.1 * max(0, 0.03 - y));
    // an edge in front, and round where it passes the temples
    return max((z + 0.03 - f * (1 - 0.45 * q - 0.55 * q ** 3.2)) * mix(0.8, 0.36, clamp(q)), abs(x) - 0.1295);
  },
  slit = (x) => 0.12 + 0.33 * abs(x),
  browTop = (x) => 0.2 + 0.088 * max(0, 1 - abs(x) / 0.12) ** 2.1,
  chin = (x) => -0.045 + 0.78 * abs(x),
  // it leaves the hinge at the temple and swings forward to the jaw
  behind = (y) => -0.05 + 0.085 * step(0.15, 0.02, y),
  shutE = (x, y, z) => max((chin(x) - y) * 0.78, y - slit(x) + 0.011, behind(y) - z),
  browE = (x, y, z) => max(slit(x) + 0.011 - y, (y - browTop(x)) * 0.62, behind(y) - z);
const visorUV = (x, y) => [0.5 * clamp(abs(x) / 0.13, 0.004, 0.98), 0.5 * clamp((y + 0.09) / 0.45, 0.03, 0.98)];

// spikes: [bearing from the top, to the back along the crest or, with side, to either side; length]
export function closeHelm(S, { crest = [], side = [], spire = 0.06 } = {}) {
  const shell = (x, y, z) => max(visorD(x, y, z), -visorD(x, y, z) - 0.018),
    t = trimW(S),
    spike = (p, d, l, r = 0.0125) => cap(p, p.map((v, i) => v + d[i] * l), r, 0.0012, S.trim),
    uv = S.n === 2 ? crackUV((x, y, z) => [0.5 + x / 0.3, (y - 0.1) / 0.34]) : visorUV;
  return [
    headPart([ell(0.106, 0.115, 0.118, { p: [0, 0.135, 0.0], ...BLACK })], 60, 0.012, { ao: 0, line: false }),
    headPart(
      [
        field((x, y, z) => max(helmD(x, y, z), LIP + 0.35 * max(0, z) - y, z > 0.02 ? min(y - 0.02, 0.185 - y) : -1), [0, 0.31], S.iron),
        cap([0, 0.292, 0.05], [0, 0.2, -0.166], 0.011, 0.011, { ...S.iron, k: 0.02 }),
      ],
      460,
      0.0082,
      { wear: 0.35 },
    ),
    headPart([field((x, y, z) => max(shell(x, y, z), shutE(x, y, z)), [-0.05, 0.13], { ...S.iron2, uv: visorUV })], 190, 0.0068, { wear: 0.5 }),
    headPart([field((x, y, z) => max(shell(x, y, z), browE(x, y, z)), [0.13, 0.3], { ...(S.n ? S.iron2 : S.iron), uv: S.n ? uv : undefined })], 190, 0.0065, { wear: 0.45 }),
    headPart(
      [
        // bronze round both halves of the visor, down the prow, over the crest and along the nape
        field((x, y, z) => max(shell(x, y, z) - 0.0035, abs(shutE(x, y, z) + 0.003) - 0.0048 * t), [-0.05, 0.13], S.trim),
        field((x, y, z) => max(shell(x, y, z) - 0.0035, abs(browE(x, y, z) + 0.003) - 0.0048 * t), [0.13, 0.3], S.trim),
        cap([0, 0.104, 0.187], [0, -0.038, 0.152], 0.0065, 0.0065, S.trim),
        cap([0, 0.146, 0.186], [0, 0.284, 0.12], 0.0075, 0.0065, S.trim),
        ...[[0.303, 0.025], [0.309, -0.022], [0.3, -0.075], [0.268, -0.127], [0.215, -0.162], [0.15, -0.172]].map(([y, z]) => [0.16 + (y - 0.16) * 1.03, -0.022 + (z + 0.022) * 1.03]).flatMap(([y, z], i, a) =>
          i ? [cap([0, a[i - 1][0], a[i - 1][1]], [0, y, z], 0.0075, 0.0075, { ...S.trim, k: 0.004 })] : [],
        ),
        cut(grow(helmD, 0.0045), (x, y, z) => max(abs(y - LIP - 0.35 * max(0, z) - 0.004) - 0.0055, z - 0.01), S.trim, [0.04, 0.07]),
        cyl(0.019, 0.017, 0.02, 0.004, { p: [0.128, 0.172, -0.03], r: [0, 0, PI / 2], ...S.trim, mirror: true }),
      ],
      640,
      0.005,
      { line: false },
    ),
    headPart(
      [
        ...(spire ? [spike([0, 0.3, 0.03], [0, 0.96, 0.05], spire + 0.01, 0.0135)] : []),
        ...crest.map(([a, l]) => spike([0, 0.16 + 0.144 * cos(a), -0.022 - 0.148 * sin(a)], [0, cos(a), -sin(a)], l + 0.01)),
        ...side.map(([a, l]) => ({ ...spike([0.122 * sin(a), 0.16 + 0.143 * cos(a), -0.03], [sin(a), cos(a), 0], l + 0.01, 0.0115) })),
        ...side.map(([a, l]) => ({ ...spike([-0.122 * sin(a), 0.16 + 0.143 * cos(a), -0.03], [-sin(a), cos(a), 0], l + 0.01, 0.0115) })),
      ],
      30 * (crest.length + side.length * 2 + 1),
      0.0055,
      { wear: 0.4 },
    ),
  ];
}

/* ==================== CHEST: written around the torso's joint ==================== */
const cuirass = [
    ell(0.2, 0.25, 0.136, { p: [0, 0.2, 0.004] }),
    ell(0.238, 0.215, 0.166, { p: [0, 0.39, -0.002], k: 0.12 }),
    cap([0.04, 0.5, -0.03], [0.16, 0.485, -0.03], 0.085, 0.078, { k: 0.06, mirror: true }), // over the shoulders
    cap([0, 0.14, 0.126], [0, 0.44, 0.158], 0.015, 0.015, { k: 0.06 }), // the keel
    cap([0.09, 0.43, -0.09], [0.075, 0.3, -0.075], 0.075, 0.06, { k: 0.05, mirror: true }), // shoulder blades
  ],
  breastD = solid(cuirass),
  // cut away round the arms, and at the collar
  breastE = (x, y, z) => max(0.15 - y, y - 0.585 + 0.5 * x * x, abs(x) - 0.24 + 0.06 * step(0.34, 0.5, y));
const BELT = 0.165;
// a belly plate that comes to a point in front and behind
const fauldD = (x, y, z) => (hypot(x, z / 0.75) - 0.203 - 0.17 * max(0, 0.15 - y)) * 0.86,
  fauldE = (x, y, z) => max(0.092 - 0.085 * max(0, 1 - abs(x) / 0.155) - y, y - 0.17);
const collarR = (y) => 0.104 + 0.012 * step(0.66, 0.69, y) + 0.104 * step(0.69, 0.55, y) ** 1.05,
  collarD = (x, y, z) => max((hypot(x * 0.92, z + 0.004) - collarR(y)) * 0.66, y > 0.6 ? 0.084 - hypot(x, z) : -1),
  collarE = (x, y, z) => max((z > 0 ? 0.505 + 0.56 * abs(x) : 0.55 + 0.42 * abs(x)) - y, y - 0.698, abs(x) - 0.19);
const breastUV = (S) => (S.n === 2 ? crackUV((x, y) => [0.5 + x / 0.5, (y - 0.12) / 0.42]) : (x, y, z) => [0.5 * (z < 0 ? 0.985 : clamp(abs(x) / 0.24, 0.004, 0.985)), 0.5 + 0.5 * clamp((y - 0.14) / 0.39, 0.01, 0.985)]);

/* ---------- the shoulder: one dome, a raised guard at the neck, three lames down the arm ---------- */
const domeF = (s) => K.PF(s, 0),
  round = (x, z) => atan2(z, x + 0.025),
  low = (x, z) => {
    const a = abs(round(x, z));
    return 0.004 - 0.05 * max(0, 1 - abs(a - 1.22) / 0.62) - 0.014 * max(0, 1 - a / 0.25);
  },
  domeD = (x, y, z) => {
    const e = hypot((x + 0.004) / 0.13, y / 0.166, z / 0.148);
    return (e - 1) * 0.128 - 0.02 * step(0.05, 0, y - low(x, z)) - 0.006 * bump(z, 0.013) * step(-0.09, -0.03, x);
  },
  inner = (x, y) => -0.092 + 0.22 * (y - 0.06) - x,
  domeE = (x, y, z) => max(low(x, z) - y, inner(x, y));
function shoulder(s, S, k) {
  const n = R_L(s),
    F = domeF(s),
    t = trimW(S),
    on = (prims, tris, cell, o = {}) => ({ cell, tris, span: 0.42, center: F.o, prims: place(F, prims), skin: () => two('sh' + n, 'ua' + n, 0.06), ...o }),
    uv = S.n === 2 ? crackUV((x, y, z) => [0.5 + z / 0.42, (y + 0.1) / 0.4]) : (x, y, z) => [0.5 + 0.5 * clamp(0.5 + round(x, z) / 3.9, 0.02, 0.98), 0.5 + 0.5 * clamp((y + 0.05) / 0.2, 0.02, 0.98)],
    [plate, rim] = edged(domeD, domeE, { ...S.iron, uv }, S.trim, [-0.05, 0.16], 0.0062 * t, 0.0045);
  const guard = (x, y, z) => x + 0.1 - 0.24 * (y - 0.06) - 3.2 * z * z,
    leaf = (y, z) => (abs(z) / 0.13 + max(0, y - 0.075) / 0.145 - 1) * 0.07;
  const arm = K.armF(s),
    inArm = (prims, tris, cell, o = {}) => ({ cell, tris, span: 0.26, center: K.mid(s, 0.16), prims: place(arm, prims), ...o });
  // the lames are on the outside of the arm only; inside there is mail
  const L = [0, 1, 2].map((i) => {
    const y1 = -0.085 - i * 0.04,
      y0 = y1 - 0.052,
      D = (x, y, z) => {
        const r = hypot(x, z) - 0.09 + i * 0.002 - 0.012 * step(y0 + 0.045, y0, y);
        return max(r, -r - 0.013);
      },
      E = (x, y, z) => max(y0 - 0.016 * max(0, 1 - abs(z) / 0.05) - y, y - y1, -0.012 - s * x);
    return edged(D, E, i % 2 ? S.iron2 : S.iron, S.trim, [y0, y1], 0.0042 * t, 0.003);
  });
  const lameSkin = (x, y, z) => two('sh' + n, 'ua' + n, step(0.05, 0.2, K.along(s)(x, y, z)));
  const spikes = [
    [0.36, 0.93, 0.0, 1],
    [0.94, 0.34, 0.0, 0.92],
    [0.5, 0.5, 0.71, 0.8],
    [0.5, 0.5, -0.71, 0.8],
  ].map(([x, y, z, l]) => {
    const e = 1 / hypot(x / 0.13, y / 0.166, z / 0.148),
      at = (r) => [x * r - 0.004, y * r, z * r];
    return [cap(at(e - 0.012), at(e + 0.085 * l * k), 0.0165, 0.0012, S.trim), ell(0.022, 0.022, 0.022, { p: at(e - 0.012), ...S.iron2 })];
  });
  return [
    on([plate], 460, 0.0078, { wear: 0.4, keep: ([x, y, z]) => domeD(s * (x - F.o[0]), y - F.o[1], z - F.o[2]) > -0.03 }),
    on([rim], 260, 0.0058, { line: false, keep: ([x, y, z]) => domeD(s * (x - F.o[0]), y - F.o[1], z - F.o[2]) > -0.012 }),
    on(
      [field((x, y, z) => max(abs(guard(x, y, z)) - 0.0075, leaf(y, z), 0.02 - y), [0.03, 0.25], { ...S.iron2, uv: S.n === 1 ? leafUV((x, y, z) => [0.5 + z / 0.26, (y - 0.04) / 0.2]) : undefined })],
      80,
      0.0075,
      { wear: 0.5 },
    ),
    on([field((x, y, z) => max(abs(guard(x, y, z)) - 0.0105, abs(leaf(y, z) + 0.003) - 0.005 * t, 0.03 - y), [0.03, 0.25], S.trim)], 90, 0.0062, { line: false }),
    on(spikes.flat(), 190, 0.0062, { wear: 0.5 }),
    inArm(L.map((q) => q[0]), 260, 0.0068, { skin: lameSkin, wear: 0.4 }),
    inArm(L.map((q) => q[1]), 330, 0.005, { skin: lameSkin, line: false }),
    inArm([field((x, y, z) => max(abs(y + 0.197) - 0.0115, abs(hypot(x, z) - 0.076) - 0.007), [-0.21, -0.18], STRAP)], 70, 0.0065, { skin: lameSkin, line: false }),
  ];
}
const wheels = (S) =>
  SIDES.flatMap((s) => {
    const F = { o: [s * 0.176, Y + 0.49, 0.156], x: [0.92, 0, -s * 0.38], y: [0, 1, 0], z: [s * 0.38, 0, 0.92] },
      face = { r: [PI / 2, 0, 0] },
      on = (prims, tris, o = {}) => ({ cell: 0.0058, tris, span: 0.1, center: F.o, skin: () => two('torso', 'sh' + R_L(s), 0.45), prims: place(F, prims), ...o });
    return [
      on([cyl(0.047, 0.047, 0.02, 0.005, { ...face, ...S.iron2, uv: wheelUV((x, y) => [0.5 + x / 0.105, 0.5 + y / 0.105]) })], 80),
      on([tor(0.047, 0.006, { ...face, p: [0, 0, 0.007], ...S.trim }), ell(0.0125, 0.0125, 0.013, { p: [0, 0, 0.012], ...S.trim })], 110, { line: false }),
    ];
  });

/* ---------- cloth and mail that hang from the belt ---------- */
// belted to the waist at the top, on a bone of its own further down
const hang = (bone) => (x, y) => (y > HP + 0.07 ? spine(x, y) : two('hips', bone, step(0.0, -0.11, y - HP)));
const OAK = 0x745539;
// A torn sheet round the hips. hem: its lower edge as [bearing, height above the ground] from tooth to notch to tooth.
// R(q, a): how far out it hangs, q metres below the belt.
function rag(C, { hem, top = HP + 0.06, R, rows = 6, fold = 0.013, turns = 8, seed = 0, wide = 0.05, bone, colour }) {
  const cols = [];
  hem.forEach(([a, y], i) => {
    const [b, z] = hem[i + 1] ?? [a, y],
      n = max(1, Math.ceil(abs(b - a) / wide));
    if (i === hem.length - 1) cols.push([a, y]);
    // the edge between a tooth and a notch is frayed too
    else for (let k = 0; k < n; k++) cols.push([mix(a, b, k / n), mix(y, z, k / n) + (k ? 0.016 * (k % 2 ? 1 : -1) * (0.6 + 0.4 * sin(i * 5 + k * 3)) : 0)]);
  });
  const crease = (a) => sin(a * turns + seed + 1.3 * sin(a * 3 + seed)),
    P = (y, a) => {
      const q = max(0, top - y),
        r = R(q, a) + fold * min(1, q * 3.2) * crease(a);
      return [sin(a) * r, y, cos(a) * r * 0.84];
    },
    e = 2e-3,
    grid = cols.map(([a, yh]) =>
      Array.from({ length: rows + 1 }, (_, j) => {
        const t = (j / rows) ** 0.9,
          y = mix(top, yh, t),
          u = P(y, a + e).map((v, i) => v - P(y, a - e)[i]),
          d = P(y + e, a).map((v, i) => v - P(y - e, a)[i]),
          N = [u[1] * d[2] - u[2] * d[1], u[2] * d[0] - u[0] * d[2], u[0] * d[1] - u[1] * d[0]],
          out = N[0] * sin(a) + N[2] * cos(a) < 0 ? -1 : 1,
          w = bone(a, y);
        return C.v(P(y, a), N.map((v) => v * out), colour(t, a, y, crease(a)), Object.entries(w).map(([b, k]) => [+b, k]));
      }),
    );
  for (let i = 0; i + 1 < grid.length; i++)
    for (let j = 0; j < rows; j++) {
      C.t(grid[i][j], grid[i + 1][j], grid[i + 1][j + 1]);
      C.t(grid[i][j], grid[i + 1][j + 1], grid[i][j + 1]);
    }
}
// Charcoal wool, darker in the folds, and brown with old mud towards the hem. A good deal lighter than the iron: the camera is high and
// far off, and cloth as dark as the armour is not seen at all.
const wool = (S) => (t, a, y, f) => {
  const m = step(0.5, 1, t + 0.18 * sin(a * 17 + y * 9)) * 0.72;
  return shade(blend(S.n === 2 ? 0x584d70 : 0x716e72, OAK, m), (0.8 + 0.4 * f) * (0.5 + 0.5 * step(0, 0.22, t)) * (t > 0.99 ? 1.2 : 1));
};
const rings = (t, a, y, f) => shade(blend(0x4b484c, 0x2a272a, t * 0.75), 0.92 + 0.2 * f);
function waistcloth(S) {
  const C = new Raw(true);
  // in front one long strip, wider than the mail over it, hanging free between the thighs
  rag(C, {
    hem: [[-0.6, 0.7], [-0.52, 0.47], [-0.45, 0.58], [-0.37, 0.4], [-0.29, 0.5], [-0.2, 0.36], [-0.11, 0.43], [0.01, 0.25], [0.1, 0.4], [0.18, 0.34], [0.26, 0.5], [0.35, 0.41], [0.44, 0.57], [0.51, 0.45], [0.6, 0.72]],
    R: (q) => 0.17 + 0.13 * q,
    rows: 7,
    fold: 0.015,
    turns: 11,
    seed: 0.6,
    bone: (a, y) => hang('front')(0, y),
    colour: wool(S),
  });
  // another behind, under the two halves: it fills the slit between them and comes down past the hem of the mantle
  rag(C, {
    hem: [[-0.62, 0.66], [-0.52, 0.45], [-0.43, 0.54], [-0.34, 0.37], [-0.25, 0.47], [-0.16, 0.32], [-0.08, 0.41], [0.02, 0.24], [0.12, 0.42], [0.2, 0.33], [0.3, 0.48], [0.4, 0.38], [0.5, 0.56], [0.62, 0.64]].map(([a, y]) => [a + PI, y]),
    R: (q) => 0.168 + 0.17 * q,
    rows: 7,
    fold: 0.014,
    turns: 10,
    seed: 2.1,
    bone: (a, y) => hang('back')(0, y),
    colour: wool(S),
  });
  // And from hip to hip behind, in two halves with a slit up the middle: short in front, where the thigh comes out, longest at the
  // outside of the knee
  for (const s of SIDES) {
    const H = [[0.56, 0.96], [0.64, 0.7], [0.72, 0.76], [0.82, 0.52], [0.9, 0.6], [1.0, 0.38], [1.1, 0.48], [1.24, 0.27], [1.38, 0.4], [1.52, 0.31], [1.68, 0.46], [1.84, 0.33], [2.0, 0.48], [2.16, 0.38], [2.3, 0.53], [2.46, 0.42], [2.62, 0.56], [2.78, 0.46], [2.92, 0.62], [3.02, 0.55], [3.08, 0.84]];
    rag(C, {
      hem: H.map(([a, y], i) => [s * a, y + (s > 0 ? 0.03 * sin(i * 2.3) : 0.03 * cos(i * 1.7))]),
      R: (q, a) => 0.182 + (0.165 + 0.13 * bump(abs(a) - 1.45, 0.9)) * q ** 0.85,
      fold: 0.02,
      seed: s + 2,
      bone: (a, y) => {
        const w = step(0.0, -0.13, y - HP),
          b = 0.55 * step(2.1, 3.0, abs(a));
        return { [B.hips]: 1 - w, [B['sk' + R_L(s)]]: w * (1 - b), [B.back]: w * b };
      },
      colour: wool(S),
    });
  }
  return { mesh: C.mesh, line: true, shadow: true };
}
function apron() {
  const C = new Raw(false);
  C.metal = 0.5;
  rag(C, {
    hem: [[-0.42, 1.0], [-0.35, 0.88], [-0.28, 0.93], [-0.2, 0.83], [-0.13, 0.88], [-0.01, 0.76], [0.11, 0.88], [0.18, 0.84], [0.26, 0.94], [0.34, 0.88], [0.42, 1.0]],
    top: HP + 0.1,
    R: (q) => 0.194 + 0.17 * q,
    rows: 3,
    fold: 0.007,
    bone: (a, y) => hang('front')(0, y),
    colour: rings,
  });
  rag(C, {
    hem: [[2.15, 0.95], [2.3, 0.89], [2.42, 0.94], [2.56, 0.87], [2.7, 0.93], [2.86, 0.86], [2.98, 0.9], [3.12, 0.79], [3.28, 0.9], [3.4, 0.85], [3.56, 0.92], [3.7, 0.87], [3.86, 0.94], [3.98, 0.89], [4.13, 0.96]],
    top: HP + 0.1,
    R: (q) => 0.194 + 0.215 * q,
    rows: 3,
    fold: 0.007,
    bone: (a, y) => hang('back')(0, y),
    colour: rings,
  });
  return { mesh: C.mesh, line: false };
}
// The tassets: four lames to a side, from the front of the thigh round to the back of it, the last one coming to a point
const lameOf = (s, i) => {
  const y1 = 0.15 - i * 0.07,
    y0 = y1 - 0.082 - (i === 3 ? 0.028 : 0),
    half = 0.92 - i * 0.05,
    D = (x, y, z) => {
      z /= 0.84;
      const q = clamp((y1 - y) / (y1 - y0)),
        r = hypot(x, z) - 0.2 - i * 0.018 - 0.032 * q ** 1.2;
      return max(r, -r - 0.0145) * 0.88;
    },
    E = (x, y, z) => {
      const a = abs(atan2(z / 0.84, s * x) + 0.02),
        r = 0.23 + i * 0.016;
      return max(y0 + (i === 3 ? 0.085 : 0.03) * (a / half) ** 1.2 - y, y - y1, (a - half) * r);
    };
  return [D, E, [y0, y1]];
};

export function suit(S, { spike = 1 } = {}) {
  const t = trimW(S),
    uv = breastUV(S),
    chest = (prims, tris, cell, o = {}) => ({ cell, tris, span: 0.42, center: TC, skin: spine, prims: inTorso(prims), ...o }),
    waist = (prims, tris, cell, o = {}) => ({ cell, tris, span: 0.3, center: [0, Y + 0.1, 0], skin: spine, prims: inTorso(prims), ...o }),
    neck = (prims, tris, cell, o = {}) => ({ cell, tris, span: 0.3, center: [0, Y + 0.6, 0], skin: only('torso'), prims: inTorso(prims), ...o });
  const [breast, breastRim] = edged(breastD, breastE, { ...S.iron, uv }, S.trim, [0.1, 0.56], 0.005 * t),
    [collar, collarRim] = edged(collarD, collarE, S.iron2, S.trim, [0.5, 0.7], 0.0055 * t),
    [fauld, fauldRim] = edged(fauldD, fauldE, S.iron, S.trim, [0, 0.17], 0.005 * t);
  // the back plate has its bronze in relief: a long lozenge down the spine, and two lines that sweep from it to the sides
  const backline = (x, y, z) =>
    max(
      breastD(x, y, z) - 0.0055,
      breastE(x, y, z) + 0.004,
      z + 0.03,
      min(
        abs(x) - 0.006 - 0.02 * max(0, 1 - abs(y - 0.51) / 0.07) - 0.014 * max(0, 1 - abs(y - 0.37) / 0.06),
        (abs(y - 0.35 + 0.62 * abs(x) - 1.1 * x * x) - 0.0045) * 0.8,
      ),
    );
  const T4 = SIDES.map((s) => [0, 1, 2, 3].map((i) => lameOf(s, i)));
  return [
    // mail, wherever plate leaves a gap
    {
      cell: 0.0095,
      tris: 460,
      span: 0.7,
      center: TC,
      skin: K.skinned,
      prims: [...inTorso([...K.trunk(MAIL), cap([0, 0.52, -0.012], [0, 0.74, 0.004], 0.088, 0.086, { ...MAIL, k: 0.02 })]), ...SIDES.flatMap((s) => place(K.armF(s), K.upperArm(MAIL, 1.12)))],
      keep: ([x, y, z]) => max(breastD(x, y - Y, z), breastE(x, y - Y, z)) > -0.006 && y > Y + 0.02,
    },
    chest([breast], 820, 0.0075, { wear: 0.35 }),
    chest([breastRim, field(backline, [0.15, 0.56], S.trim)], 460, 0.0056, { line: false }),
    neck([collar], 360, 0.0072, { wear: 0.4 }),
    neck([collarRim, ], 330, 0.0052, { line: false }),
    // leather that ties the shoulders to the collar
    neck(
      SIDES.flatMap((s) => [1, -1].map((f) => box(0.03, 0.013, 0.05, 0.004, { p: [s * 0.142, 0.617, f * 0.062 - 0.008], r: [f * 0.5, 0, -s * 0.62], ...STRAP }))),
      90,
      0.006,
      { line: false },
    ),
    ...SIDES.flatMap((s) => shoulder(s, S, spike)),
    ...wheels(S),
    waist([fauld], 220, 0.0075, { wear: 0.4 }),
    waist([fauldRim, cap([0, 0.15, 0.152], [0, 0.012, 0.17], 0.005, 0.004, S.trim)], 150, 0.0055, { line: false }),
    // the belt, its buckle, and the end of it, looped under and hanging
    waist([field((x, y, z) => max(abs(y - BELT) - 0.0235, abs(hypot(x, z / 0.73) - 0.213) - 0.009), [BELT - 0.03, BELT + 0.03], STRAP)], 170, 0.0072, { line: false }),
    waist(
      [
        box(0.058, 0.062, 0.016, 0.005, { p: [-0.022, BELT, 0.166], ...S.trim }),
        box(0.032, 0.036, 0.05, 0.004, { p: [-0.022, BELT, 0.166], sub: true }),
        box(0.036, 0.007, 0.014, 0.003, { p: [-0.026, BELT, 0.17], ...S.trim }),
        box(0.112, 0.036, 0.011, 0.004, { p: [0.052, BELT - 0.018, 0.164], r: [0, 0.24, -0.26], ...LEATHER }),
        box(0.036, 0.062, 0.014, 0.005, { p: [0.068, BELT - 0.006, 0.166], r: [0, 0.3, 0.05], ...STRAP }),
      ],
      130,
      0.0056,
      { line: false },
    ),
    {
      cell: 0.006,
      tris: 80,
      span: 0.26,
      center: [0.07, HP, 0.17],
      line: false,
      skin: hang('front'),
      prims: inHips([
        box(0.034, 0.3, 0.01, 0.004, { p: [0.076, 0.07, 0.186], r: [-0.13, 0.3, 0.03], ...STRAP }),
        box(0.037, 0.03, 0.013, 0.004, { p: [0.08, -0.075, 0.205], r: [-0.13, 0.3, 0.03], ...S.trim }),
      ]),
    },
    ...SIDES.flatMap((s, k) => {
      const b = 'sk' + R_L(s),
        on = (prims, tris, cell, o = {}) => ({ cell, tris, span: 0.42, center: [s * 0.2, HP, 0], prims: inHips(prims), skin: hang(b), ...o });
      return [
        on(T4[k].map(([D, E, r], i) => field((x, y, z) => max(D(x, y, z), E(x, y, z)), r, { ...(i % 2 ? S.iron2 : S.iron), uv: S.n === 2 ? crackUV((x, y, z) => [0.5 + z / 0.5, (y + 0.2) / 0.36]) : undefined })), 420, 0.0074, { wear: 0.4 }),
        on(T4[k].map(([D, E, r], i) => field((x, y, z) => max(D(x, y, z) - 0.003, abs(E(x, y, z) + 0.003) - 0.0045 * t), r, S.trim)), 520, 0.0053, { line: false }),
        // two straps with their studs
        on(
          [0.72, 1.5].flatMap((a) => {
            const p = (r) => [s * sin(a) * r, 0, cos(a) * r * 0.84];
            const o = { r: [0, s * a, 0] };
            return [box(0.024, 0.085, 0.012, 0.005, { p: [p(0.224)[0], 0.125, p(0.224)[2]], ...o, ...STRAP }), ell(0.0065, 0.0065, 0.0065, { p: [p(0.231)[0], 0.098, p(0.231)[2]], ...S.trim })];
          }),
          90,
          0.0058,
          { line: false },
        ),
      ];
    }),
    apron(),
    waistcloth(S),
  ];
}

/* ==================== GLOVES: the elbow and everything past it, down the arm's own -Y ==================== */
// an open hand, its fingers a little curled: thumb along +Y, palm towards -X on his left
const easy = (c) => [
  ell(0.021, 0.046, 0.047, { p: [0.03, 0.002, -0.022], ...c }),
  ...[0, 1, 2, 3].flatMap((i) => {
    const y = 0.036 - i * 0.0235,
      l = [0.94, 1.04, 1, 0.82][i],
      r = i === 3 ? 0.0105 : 0.012,
      P = [[0.034, 0.018], [0.031, 0.05], [0.014, 0.077], [-0.008, 0.085]].map(([x, z]) => [x, y * (1 + z), 0.018 + (z - 0.018) * l]);
    return [0, 1, 2].map((k) => cap(P[k], P[k + 1], r * (1 - k * 0.1), r * (0.92 - k * 0.12), { ...c, k: k ? 0.003 : 0.008 }));
  }),
  cap([0.022, 0.04, -0.035], [0.004, 0.062, 0.0], 0.0155, 0.013, { ...c, k: 0.012 }),
  cap([0.004, 0.062, 0.0], [-0.006, 0.058, 0.032], 0.0125, 0.0105, { ...c, k: 0.004 }),
];
export function gauntlets(S, claw = 0) {
  const t = trimW(S),
    uv = S.n === 1 ? leafUV((x, y, z) => [0.5 + z / 0.2, (y + W + 0.005) / 0.21]) : S.n ? crackUV((x, y) => [0.5 + x / 0.3, (y + W) / 0.5]) : undefined,
    tube = cyl(0.053, 0.074, 0.2, 0.006, { p: [0, -W + 0.095, 0] }).dist;
  return SIDES.flatMap((s) => {
    const iron = { color: S.iron2.color, metal: 1 },
      // the great plate over the outside of the forearm, its upper corner drawn to a point
      guardD = (x, y, z) => {
        const q = clamp((y + W - 0.0) / 0.21),
          r = hypot(x, z) - mix(0.07, 0.093, q) - 0.008 * bump(z, 0.012);
        return max(r, -r - 0.013) * 0.95;
      },
      guardE = (x, y, z) => max(-W - 0.012 - 0.012 * max(0, 1 - abs(z) / 0.06) - y, y + W - 0.165 - 0.06 * max(0, 1 - abs(z + 0.012) / 0.075), (0.012 - s * x) * 0.95),
      // the elbow: a cup with a crease across it, a flared collar above and below, and a fan on the outside
      cupD = (x, y, z) => ell(0.08, 0.07, 0.074, { p: [0, -A, -0.016] }).dist(x, y, z) - 0.009 * bump(y + A, 0.013) * step(0.03, -0.03, z),
      flare = (up) => (x, y, z) => {
        const q = up * (y + A),
          a = max(0, 1 - hypot(s * x - 0.07, z + 0.03) / 0.09),
          r = hypot(x, z + 0.006) - 0.07 - 0.42 * max(0, q - 0.025);
        return max(r, -r - 0.012, 0.022 - q, q - 0.05 - 0.03 * a) * 0.9;
      },
      flareRim = (up) => (x, y, z) => {
        const q = up * (y + A),
          a = max(0, 1 - hypot(s * x - 0.07, z + 0.03) / 0.09),
          r = hypot(x, z + 0.006) - 0.07 - 0.42 * max(0, q - 0.025);
        return max(r - 0.003, -r - 0.015, abs(q - 0.05 - 0.03 * a) - 0.0045 * t) * 0.9;
      },
      hand = (prims, tris, cell = 0.0062, o = {}) => ({ cell, tris, span: 0.16, center: handF(s).o, skin: only('ha' + R_L(s)), prims: place(handF(s), prims), ...o }),
      [guard, guardRim] = edged(guardD, guardE, { ...S.iron, uv }, S.trim, [-W - 0.02, -W + 0.23], 0.005 * t, 0.0035);
    return [
      K.onArm(s, K.foreArm(MAIL, 1.1), 0.38, 60, 0.0095, { keep: ([x, y, z]) => K.along(s)(x, y, z) < W - 0.13 }),
      hand(
        [
          ...(s < 0 ? K.fist(iron, 1.06) : easy(iron)),
          // plates over the back of the hand
          cap([s < 0 ? 0 : 0.022, 0.03, -0.058], [s < 0 ? 0 : 0.022, -0.026, -0.058], 0.031, 0.031, { ...S.iron2, k: 0.012, disp: (x, y, z) => -0.004 * bump(K.tri(z * 24), 0.25) }),
          ...(claw ? [0, 1, 2].map((i) => K.thorn(s < 0 ? [0.0, 0.034 - i * 0.027, 0.05] : [0.034, 0.034 - i * 0.026, 0.024], s < 0 ? [0.0, 0.036 - i * 0.03, 0.092] : [0.066, 0.038 - i * 0.03, 0.042], 0.0125, S.trim)) : []),
        ],
        s < 0 ? 250 : 330,
        0.0058,
        { wear: 0.3 },
      ),
      K.onArm(
        s,
        [cut(tube, () => -1, S.iron2, [-W - 0.01, -W + 0.2]), field(cupD, [-A - 0.07, -A + 0.07], S.iron), field(flare(1), [-A, -A + 0.09], S.iron2), field(flare(-1), [-A - 0.09, -A], S.iron2), ell(0.011, 0.058, 0.056, { p: [s * 0.079, -A, 0.012], r: [0, 0, s * 0.12], ...S.iron })],
        0.44,
        520,
        0.0068,
        { wear: 0.45 },
      ),
      K.onArm(s, [guard], 0.5, 170, 0.0068, { wear: 0.45 }),
      K.onArm(
        s,
        [
          guardRim,
          field(flareRim(1), [-A, -A + 0.09], S.trim),
          field(flareRim(-1), [-A - 0.09, -A], S.trim),
          ...(claw ? [K.thorn([0, -A, -0.07], [0, -A + 0.03, -0.15], 0.02, S.trim)] : []),
        ],
        0.45,
        340,
        0.0054,
        { line: false },
      ),
      K.onArm(s, [0.045, 0.125].map((h) => cut(grow(tube, 0.006), (x, y) => abs(y + W - h) - 0.0095, STRAP, [-W, -W + 0.2])), 0.5, 100, 0.0066, { line: false }),
    ];
  });
}

/* ==================== BOOTS: the legs, whole ==================== */
export function greaves(S, wings = 0) {
  const t = trimW(S);
  return [
    {
      cell: 0.012,
      tris: 140,
      span: 0.55,
      center: [0, HP - 0.25, 0],
      skin: K.legSkin,
      prims: inHips([
        ell(0.172, 0.12, 0.13, { p: [0, -0.02, -0.005], ...MAIL }),
        ell(0.086, 0.09, 0.07, { p: [0.08, -0.07, -0.05], ...MAIL, k: 0.04, mirror: true }),
        cap([0.106, -0.06, 0], [SIZE.hipX, -0.05 - SIZE.thigh, -0.004], 0.108, 0.078, { ...MAIL, mirror: true, k: 0.03 }),
      ]),
    },
    ...eachLeg(({ s, shin, knee, thigh, foot }) => {
      // smooth, with an edge down the shin
      const base = solid([...K.calf(S.iron, 0.99), cap([0, -0.05, 0.056], [0, -0.42, 0.046], 0.022, 0.016, { k: 0.04 })]),
        calfD = (x, y, z) => base(x, y, z) - 0.018 * step(-0.375, -0.44, y),
        // two lames below the knee, points downwards
        v = (x, y) => (y + 0.185 - 0.62 * abs(x)) / 0.056,
        kneeD = (x, y, z) => calfD(x, y, z) - 0.006 - 0.013 * (1 - (v(x, y) - floor(v(x, y)))),
        kneeE = (x, y, z) => max(-v(x, y) * 0.05, y + 0.045, -0.002 - z);
      const legE = (x, y, z) => max(-0.425 - 0.03 * max(0, 1 - abs(x) / 0.06) * (z > 0 ? 1 : 0) - y, y + 0.055);
      // up the thigh four lames, points upwards, each over the one above it
      const thighD = (x, y, z) => {
          const q = clamp(y / 0.4);
          return hypot(x + s * 0.004 * q, z - 0.012 * q) - mix(0.095, 0.13, q ** 0.8) - 0.012 * bump(x, 0.02) * step(0, 0.05, z);
        },
        u = (x, y) => (y - 0.075 + 0.62 * abs(x)) / 0.07,
        cuisseD = (x, y, z) => thighD(x, y, z) - (z > -0.02 ? 0.013 * (u(x, y) - floor(u(x, y))) * step(-0.02, 0.04, z) : 0),
        cuisseE = (x, y, z) => max(0.05 - y, y - 0.31 + 0.5 * max(0, abs(x) - 0.04), -0.045 - z);
      // the knee: five-sided, with an edge down the middle
      const copD = (x, y, z) => max(ell(0.09, 0.098, 0.07, { p: [0, 0.004, 0.046] }).dist(x, y, z), (abs(x) * 0.42 + z - 0.121 + 0.35 * max(0, abs(y) - 0.02)) * 0.86),
        copE = (x, y, z) => max(-0.078 + 0.42 * abs(x) - y, y - 0.082 + 0.36 * abs(x), 0.02 - z),
        [cop, copRim] = edged(copD, copE, { ...S.iron2, uv: S.n === 1 ? leafUV((x, y) => [0.5 + x / 0.17, (y + 0.09) / 0.18]) : undefined }, S.trim, [-0.08, 0.09], 0.005 * t);
      const feather = (o, d, l, c) => K.strand([o, [o[0] + d[0] * l * 0.5 + s * 0.02, o[1] + d[1] * l * 0.5, o[2] + d[2] * l * 0.5], o.map((q, i) => q + d[i] * l)], (q) => mix(0.013, 0.002, q), c);
      // the lames of the foot, and its edge
      const toe = [
          cap([0, 0.05, -0.012], [0, -0.02, -0.012], 0.07, 0.068, S.iron),
          cap([0, -0.024, -0.03], [0.002, -0.04, 0.12], 0.064, 0.058, { ...S.iron, k: 0.03 }),
          cap([0.002, -0.042, 0.12], [0, -0.056, 0.205], 0.058, 0.03, { ...S.iron, k: 0.03 }),
          cap([0, 0.03, 0.045], [0, -0.034, 0.225], 0.014, 0.009, { ...S.iron, k: 0.035 }),
        ],
        toeD = solid(toe),
        w = (x, z) => (z - 0.052 - 0.35 * abs(x)) / 0.036,
        footD = (x, y, z) => toeD(x, y, z) + (w(x, z) > 0 && w(x, z) < 4 ? 0.008 * (w(x, z) - floor(w(x, z))) - 0.004 : 0);
      return [
        shin([field((x, y, z) => max(calfD(x, y, z), legE(x, y, z)), [-0.46, -0.05], { ...S.iron, uv: S.n === 2 ? crackUV((x, y) => [0.5 + x / 0.44, (y + 0.45) / 0.8]) : undefined })], 270, 0.0082, { wear: 0.4 }),
        shin([field((x, y, z) => max(kneeD(x, y, z), kneeE(x, y, z)), [-0.2, -0.04], S.iron2)], 130, 0.0075, { wear: 0.45 }),
        shin(
          [
            field((x, y, z) => max(calfD(x, y, z) - 0.0215, 0.006 - calfD(x, y, z), abs(v(x, y) - clamp(floor(v(x, y) + 0.5), 0, 1)) * 0.05 - 0.0045 * t, 0.004 - z), [-0.2, -0.05], S.trim),
            field((x, y, z) => max(calfD(x, y, z) - 0.004, abs(legE(x, y, z) + 0.003) - 0.005 * t, y + 0.3), [-0.46, -0.38], S.trim),
            cap([0, -0.2, 0.081], [0, -0.42, 0.071], 0.0042, 0.0042, S.trim),
          ],
          300,
          0.0055,
          { line: false },
        ),
        shin([-0.125, -0.34].map((y) => cut(grow(calfD, 0.007), (x, q, z) => max(abs(q - y) - 0.0105, z - 0.03), STRAP, [y - 0.02, y + 0.02])), 110, 0.0066, { line: false }),
        thigh([field((x, y, z) => max(cuisseD(x, y, z), cuisseE(x, y, z)), [0.03, 0.36], S.iron)], 280, 0.0075, { wear: 0.4 }),
        thigh([field((x, y, z) => max(thighD(x, y, z) - 0.0165, 0.004 - thighD(x, y, z), abs(u(x, y) - max(1, floor(u(x, y) + 0.5))) * 0.06 - 0.004 * t, 0.012 - z, y - 0.27), [0.05, 0.3], S.trim)], 210, 0.0053, { line: false }),
        knee([cop], 130, 0.0072, { wear: 0.5 }),
        knee(
          [
            copRim,
            cap([0, -0.07, 0.105], [0, 0.07, 0.107], 0.005, 0.005, S.trim),
            ...(wings ? [0, 1, 2, 3].map((i) => feather([s * 0.085, 0.01 - i * 0.014, 0.0], [s * 0.35, 0.75 - i * 0.24, -0.62], 0.19 - i * 0.025, i % 2 ? S.trim : S.iron2)) : []),
          ],
          wings ? 220 : 130,
          0.0056,
          { line: false },
        ),
        // the fan at the outside of the knee, in three lobes
        knee([[0.028, -0.002, 0.034], [-0.03, 0.002, 0.034], [-0.004, -0.03, 0.032]].map(([y, z, r], i) => ell(0.0095, r, r * 1.05, { p: [s * 0.093, y, z - 0.004], r: [0, 0, s * 0.1], ...S.iron, k: i ? 0.012 : 0 })), 70, 0.0068, { wear: 0.5 }),
        foot([field(footD, [-0.1, 0.1], S.iron)], 300, 0.0078, { wear: 0.45 }),
        foot(
          [
            field((x, y, z) => max(toeD(x, y, z) - 0.0055, abs(w(x, z) - clamp(floor(w(x, z) + 0.5), 0, 4)) * 0.034 - 0.0032 * t, -0.035 - y), [-0.1, 0.1], S.trim),
            cap([0, 0.0, 0.09], [0, -0.045, 0.225], 0.0045, 0.004, S.trim),
          ],
          150,
          0.0054,
          { line: false },
        ),
        ...(wings
          ? [
              foot(
                [0, 1, 2].map((i) =>
                  K.strand([[0.068, 0.03 - i * 0.012, -0.02], [0.103, 0.07 - i * 0.03, -0.09], [0.098, 0.13 - i * 0.05, -0.17 + i * 0.02]], (q) => mix(0.013, 0.002, q), i % 2 ? S.iron2 : S.trim),
                ),
                80,
                0.0065,
              ),
            ]
          : []),
      ];
    }),
  ];
}
