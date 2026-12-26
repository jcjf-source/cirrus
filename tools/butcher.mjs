// The Butcher's Due: kid gloves with copper cuffs under an oxblood bracer, and boots that are never quite dry. There is no turnaround of them, only the
// icons of the Surgeon's Gloves and the Gravedigger Boots, so tools/skin_butcher.py paints a panel for every piece and this says where on it each place
// lies: u round the leg, the arm or the foot, v along it. As in tools/storm.mjs a leg is q outwards from its middle, y down the page and z towards the
// viewer; an arm is L down from the elbow, u outwards and z towards where the forearm folds. All in 1.63 mm. Run tools/skin_butcher.py first.
import { forge, finish, sculptField, save, loft, capsule, ball, line, clamp, step, bump, mix, max, min, abs, hypot, sin, cos, atan2, PI } from './gear.mjs';
import { eval1, ell, cap, place } from './sculpt.mjs';
import { FRAMES, BONES } from '../js/herorig.js';
import * as A from './armour.mjs';

const K = 0.00163, py = (y) => 1428 - (y + 0.049) / K, my = (p) => (1428 - p) * K - 0.049, MID = 72.4, RL = A.R_L;
const form = (f, o) => sculptField((x, y, z) => f(x / K, py(y), z / K) * K, o),
  part = ({ mid: [x, y, z = 0], reach, cell = 3, art, skin, ...o }) => ({
    cell: cell * K, span: (reach + 5 * cell) * K, center: [x * K, my(y), z * K], slack: 4 * cell * K, tris: 400, ...o,
    art: art && ((a, b, c, n) => art(a / K, py(b), c / K, n)), skin: (a, b, c) => skin(a / K, py(b), c / K, a, b, c),
  });
// a sheet th thick under the surface d, where e is negative, with a border rim higher and wide broad
const plate = (d, e, th = 5, rim = 2, wide = 6) => max(d - rim * step(-wide - 1.5, -wide + 1, e), -d - th, e * 0.8);
// a panel that meets itself behind: its two ends are told apart, so that no triangle runs back across the whole of it
const at = (view, u, v, long = 0) => ({ view, f: [u, v], tag: long && abs(u) > long * 0.5 ? (u > 0 ? 1 : 2) : 0 });
const round = (y, x) => atan2(y, x) / PI; // -1 to 1

/* ==================== EDGES, as tools/skin_butcher.py paints them ==================== */
const toeEdge = (v) => 108 + 7 * abs(sin((v / 58) * 3)),
  bandEdge = (u) => 27 + 11 * abs(cos((u / 160) * PI * 4)),
  kneeEdge = (q, y) => { const a = abs(q); return max(1030 + 0.42 * a - y, y - 1134 + 0.72 * a, a - 58); },
  foldEdge = (u) => 54 + 13 * bump(abs(u) - 40, 26) + 5 * cos((u / 210) * PI * 2),
  COUTER = [[-180, -30, 30], [-135, -34, 32], [-90, -44, 33], [-45, -36, 28], [0, -40, 25], [30, -44, 27], [60, -24, 14], [90, -13, 7], [130, -16, 14], [180, -30, 30]],
  TOP = COUTER.map((r) => [r[0], r[1]]), LOW = COUTER.map((r) => [r[0], r[2]]);

/* ==================== BOOTS ==================== */
const LEG = [[1080, 0, 50, -62, 50], [1130, 0, 57, -72, 54], [1180, 0, 57, -76, 52], [1225, 0, 52, -70, 47], [1262, 0, 45, -59, 43], [1300, 0, 42, -51, 43], [1335, 0, 43, -50, 46], [1370, 0, 45, -54, 50], [1412, 0, 44, -57, 50]],
  leg0 = loft(LEG, { soft: 6 }), midZ = (y) => { const r = [3, 4].map((i) => line(LEG.map((l) => [l[0], l[i]]), y)); return (r[0] + r[1]) / 2; },
  // it has sunk into itself a little above the ankle
  shaftD = (q, y, z) => { const a = round(q, z - midZ(y)), w = 5 * sin(a * PI * 2 + 0.6) + 3 * a; return leg0(q, y, z) - 2.6 * bump(y - 1233 - w, 8) - 3 * bump(y - 1299 - w, 7) - 2 * bump(y - 1345 + w, 7) + 1.6 * bump(y - 1246 - w, 7); },
  legU = (q, y, z, wide) => round(q, z - midZ(y)) * wide;
const sm = (u, v, k) => { const t = max(0, k - abs(u - v)) / k; return min(u, v) - t * t * k * 0.25; },
  vampD = (q, y, z) => { const a = capsule([0, 1352, -4], [0, 1384, 60], 38, 37)(q, y, z), b = ball(1.5, 1400, 88, 43, 41, 56)(q, y, z), h = capsule([0, 1340, 6], [0, 1372, 70], 30, 26)(q, y, z); return sm(sm(a, b, 22), h, 18); },
  // forwards along the foot, and down over the toe; and round it
  along = (q, y, z) => (z < 98 ? z : 98 + 46 * atan2(z - 98, hypot(q, 1420 - y))), over = (q, y) => atan2(q, max(4, 1420 - y)) * 58,
  // the plane the strap over the instep lies in: from the front of the ankle down to the heel. Forwards of it is the front of the shoe
  TILT = [0.79, 0.613], ahead = (y, z) => (z - 46) * TILT[1] + (y - 1345) * TILT[0], alongStrap = (y, z) => (z - 46) * TILT[0] - (y - 1345) * TILT[1],
  soleD = (q, z) => { const x = q - 1.5 * step(20, 80, z), c = [[-16, 47], [22, 40], [66, 48], [98, 46]]; let b = 1e9; for (let i = 1; i < 4; i++) { const [z0, r0] = c[i - 1], [z1, r1] = c[i], t = clamp((z - z0) / (z1 - z0)); b = min(b, hypot(x, z - mix(z0, z1, t)) - mix(r0, r1, t)); } return b; },
  soleU = (q, z) => { const a = abs(q); return (q < 0 ? -1 : 1) * (z > 98 ? 46 * atan2(a, z - 98) : z > -16 ? 72 + 98 - z : 186 + 45 * atan2(-16 - z, a)); };
function boots() {
  const P = [{ ...part({ name: 'mail', mid: [0, 900], reach: 330, cell: 7.4, tris: 190, skin: () => 0, prims: A.inHips([ell(0.172, 0.12, 0.13, { p: [0, -0.02, -0.005], ...A.MAIL }), ell(0.086, 0.09, 0.07, { p: [0.08, -0.07, -0.05], ...A.MAIL, k: 0.04, mirror: true }), cap([0.106, -0.06, 0], [0.118, -0.535, -0.004], 0.108, 0.074, { ...A.MAIL, mirror: true, k: 0.03 })]) }), skin: A.legSkin, ao: 0.75 }];
  for (const s of [-1, 1]) {
    const n = RL(s), Q = (x) => s * x - MID, leg = (f) => form((x, y, z) => f(Q(x), y, z)),
      ankle = (x, y) => A.two('sn' + n, 'ft' + n, step(1350, 1392, y)),
      on = (name, bone, prims, mid, reach, cell, tris, art, o) => part({ name, prims, mid: [s * (MID + mid[0]), mid[1], mid[2]], reach, cell, tris, skin: typeof bone === 'string' ? A.only(bone + n) : bone, art: (x, y, z, m) => art(Q(x), y, z, [s * m[0], -m[1], m[2]]), ...o });
    // --- the thigh: three plates, each over the one below it
    const EDGE = [[936, 0.42], [984, 0.42], [1034, 0.42]],
      thigh = (q, y, z) => { const t = clamp((1076 - y) / 211); return hypot(q + 2.4 * t, z - 7 * t) - mix(47.5, 65, t ** 0.8) - 3.5 * max(0, 1 - abs(q) / 22) * step(0, 30, z); },
      edgeY = (i, q, z) => EDGE[i][0] - EDGE[i][1] * hypot(q, 0.4 * max(0, 40 - z)) + 12,
      lame = (i) => (q, y, z) => { const e = y - edgeY(i, q, z); return plate(thigh(q, y, z) - 2 - (2 - i) * 1.3 - 3.5 * step(-60, 0, e), max(e, -e - (i ? 66 : 50), -z - 12), 5, 1.2, 6); },
      lameArt = (i) => (q, y, z) => at('lame', atan2(q, z) * 62, clamp(edgeY(i, q, z) - y, -1, 76));
    // --- the knee
    const knee0 = (q, y, z) => max(ball(0, 1082, 20, 60, 74, 55)(q, y, z), (abs(q) * 0.4 + z - 79 + 0.3 * abs(y - 1084)) * 0.86),
      kneeU = (q, z) => atan2(q, z + 6) * 46, cop = (q, y, z) => plate(knee0(q, y, z), max(kneeEdge(kneeU(q, z), y), -14 - z), 7, 2, 7),
      disc = (q, y, z) => { const r = hypot(y - 1082, z + 8), d = q - 56; return max(r - 23, abs(d) - 3 - 1.8 * step(15.5, 17.5, r) - 3.5 * step(8, 5, r)); };
    // --- the boot
    const foot = (q, y, z) => { const v = vampD(q, y, z), m = along(q, y, z), cap = step(-0.7, 0.7, m - toeEdge(over(q, y))) * 2.6; return max(v - cap, -ahead(y, z) - 1, y - 1408); },
      shaft = (q, y, z) => { const d = shaftD(q, y, z); return max(d, 1142 - y, y - 1408, y < 1172 ? -d - 6 : -1e3); },
      foldE = (q, y, z) => { const u = legU(q, y, z, 210); return max(1138 - y, y - 1138 - foldEdge(u), z > 0 ? 4 + 0.26 * (y - 1142) - abs(q) : -99); },
      fold = (q, y, z) => { const t = clamp((y - 1138) / 62), d = shaftD(q, min(y, 1210), z) - 5 - 12 * t ** 0.8, e = foldE(q, y, z); return max(d - 1.2 * step(-5, -3, e), -d - 4.5 - 9 * step(1150, 1141, y), e * 0.8) * 0.95; },
      sole = (q, y, z) => { const d = soleD(q, z), u = soleU(q, z), lug = abs(((abs(u) + 13) % 23.6) - 11.8) - 4, arch = z > 0 && z < 27 ? 1420 : 1428; return max(d - (y < 1410 ? 1.5 : 0) + (y > 1419.5 && d > -11 && lug < 0 ? 9 : 0), 1402 - y, y - arch); };
    const skinOf = (q, y, z) => min(shaftD(q, y, z), max(vampD(q, y, z), -ahead(y, z) - 9)),
      band = (h, off) => (q, y, z) => { const d = skinOf(q, y, z) - 3.4; return max(d, -d - 6.5, abs(off(q, y, z)) - h); },
      level = (y0, k) => (q, y, z) => y - y0 - k * q, slant = (q, y, z) => ahead(y, z) + 0.05 * q,
      STRAPS = [[7.5, level(1268, 0.05), [0, 1268, -4], 66], [7.5, level(1318, -0.04), [0, 1318, 0], 62], [8, slant, [0, 1372, 6], 78]],
      strapU = [(q, y, z) => legU(q, y, z, 150), (q, y, z) => legU(q, y, z, 145), (q, y, z) => round(q, alongStrap(y, z) + 38) * 165];
    // a buckle, lying on the strap at an angle from the front of him
    const buckle = (off, a, y0, slope, z0) => {
      let r = 95, p; const dir = [sin(a), cos(a)], P = (R) => { const q = dir[0] * R, z = z0 + dir[1] * R; return [q, y0(q, z), z]; };
      while (r > 10 && skinOf(...P(r)) > 4.6) r -= 0.25;
      p = P(r); const N = [dir[0], 0, dir[1]], T = [dir[1] * cos(slope), sin(slope), -dir[0] * cos(slope)], U = [-dir[1] * sin(slope), cos(slope), dir[0] * sin(slope)], dot = (q, y, z, a) => (q - p[0]) * a[0] + (y - p[1]) * a[1] + (z - p[2]) * a[2];
      const f = (q, y, z) => { const x = dot(q, y, z, T), v = dot(q, y, z, U), d = dot(q, y, z, N) + (x * x + v * v * 0.2) / 105, e = max(abs(x) - 10.5, abs(v) - 12), g = hypot(max(e + 2, 0), 0) + min(e, 0); return max(min(max(g, -e - 4.2), max(abs(v) - 1.7, abs(x) - 9)), abs(d) - 2.4) * 0.9; };
      return on('buckle', off, [leg(f)], p, 19, 1.5, 130, (q, y, z, m) => at('copper', dot(q, y, z, T), 13 * m[1] - 5 * (m[0] * N[0] + m[2] * N[2])), { shine: 0.35 });
    };
    P.push(
      ...EDGE.map(([y0], i) => on('thigh', 'th', [leg(lame(i))], [0, y0 - 40, 20], 92, 2.9, 340, lameArt(i))),
      on('knee', 'sn', [leg(cop)], [0, 1082, 20], 80, 2.6, 540, (q, y, z) => at('knee', kneeU(q, z), y)),
      on('knee disc', 'sn', [leg(disc)], [58, 1082, -8], 30, 1.9, 280, (q, y, z) => at('disc', z + 8, y - 1082)),
      on('knee strap', 'sn', [leg((q, y, z) => { const d = hypot(q, z + 2) - 52; return max(abs(d) - 3, abs(y - 1083) - 8, z + 6); })], [0, 1083, -25], 62, 3, 130, (q, y, z) => at('strap', round(q, z) * 150, y - 1083, 150)),
      // what is between his knee and the boot
      { ...part({ name: 'stocking', mid: [s * MID, 1128, -6], reach: 74, cell: 4.5, tris: 200, skin: A.only('sn' + n), prims: [sculptField((x, y, z) => { const q = Q(x / K), Y = py(y), w = z / K; return max(Y > 1078 ? leg0(q, max(Y, 1090), w) + 8 : ball(0, 1078, -5, 43, 40, 48)(q, Y, w), Y - 1180) * K; }, A.MAIL)] }), ao: 0.75 },
      on('shaft', ankle, [leg(shaft)], [0, 1275, -8], 142, 3, 960, (q, y, z, m) => (y < 1172 && (m[0] * q + m[2] * z < 0 || m[1] < -0.8) ? at('dark', 0, 0) : ({ ...at('shaft', legU(q, y, z, 165), y, 165), shine: 0.3 * step(1322, 1336, y) }))),
      on('fold', 'sn', [leg(fold)], [0, 1172, -10], 98, 2.6, 800, (q, y, z, m) => (m[0] * q + m[2] * z < -20 ? at('dark', 0, 0) : at('fold', legU(q, y, z, 210), clamp(min(y - 1138, foldEdge(legU(q, y, z, 210)) - 0.6), -5, 81), 210))),
      on('foot', ankle, [leg(foot)], [0, 1378, 66], 96, 2.7, 820, (q, y, z) => at('vamp', along(q, y, z), over(q, y)), { shine: 0.3 }),
      on('sole', ankle, [leg(sole)], [0, 1415, 42], 106, 2.2, 680, (q, y, z) => at('sole', soleU(q, z), y, 256)),
      ...STRAPS.map(([h, off, mid, reach], i) => on('strap', ankle, [leg(band(h, off))], mid, reach, 2.7, 230, (q, y, z) => at('strap', strapU[i](q, y, z), clamp(off(q, y, z) * (8.8 / h), -8.8, 8.8), 150))),
      buckle(ankle, 0.95, (q) => 1268 + 0.05 * q, 0.03, -6), buckle(ankle, 0.8, (q) => 1318 - 0.04 * q, -0.03, -2), buckle(ankle, 1.0, (q, z) => 1345 - (0.05 * q + (z - 46) * TILT[1]) / TILT[0], 0.55, 12),
    );
  }
  return P;
}

/* ==================== GLOVES ==================== */
const EL = 0.315, inFrame = (F, s, x, y, z) => { const p = [x - F.o[0], y - F.o[1], z - F.o[2]], d = (a) => p[0] * a[0] + p[1] * a[1] + p[2] * a[2]; return [s * d(F.x), d(F.y), d(F.z)]; },
  inArm = (s, x, y, z) => { const [u, v, w] = inFrame(FRAMES[BONES['ua' + RL(s)]], s, x, y, z); return [(-v - EL) / K, u / K, w / K]; };
// an open hand, as he has it in js/mesh/hero.js: thumb along +Y, palm towards -X on his left; in kid, so a little fuller
const F = 1.07, open = (c) => [
    ell(0.0215, 0.046, 0.047, { p: [0.03, 0.002, -0.022], ...c }),
    ...[0, 1, 2, 3].flatMap((i) => { const l = [0.94, 1.04, 1, 0.82][i], r = (i === 3 ? 0.0105 : 0.012) * F, Y = 0.036 - i * 0.0235, P = [[0.034, 0.018], [0.031, 0.05], [0.014, 0.077], [-0.008, 0.085]].map(([x, z]) => [x, Y * (1 + z), 0.018 + (z - 0.018) * l]); return [0, 1, 2].map((k) => cap(P[k], P[k + 1], r * (1 - k * 0.06), r * (0.96 - k * 0.08), { ...c, k: k ? 0.003 : 0.008 })); }),
    cap([0.022, 0.03, -0.035], [0.012, 0.05, -0.014], 0.0155, 0.0145, { ...c, k: 0.012 }),
    cap([0.006, 0, -0.1], [0.02, 0, -0.045], 0.034, 0.029, { ...c, k: 0.012 }),
  ],
  // closed on the hilt: each finger bends at its joints instead of running round it
  closed = (c) => [
    ell(0.0355, 0.049, 0.05, { p: [0, -0.002, -0.045], ...c }),
    ...[0, 1, 2, 3].flatMap((i) => { const y = 0.036 - i * 0.0243, R = i === 3 ? 0.0435 : [0.0475, 0.049, 0.048][i], r = i === 3 ? 0.0125 : 0.0145, P = [-0.5, 1.02, 2.2, 3.35].map((a) => [-cos(a) * R * (a < 0 ? 0.86 : 1), y, sin(a) * R + 0.002]); return [0, 1, 2].map((k) => cap(P[k], P[k + 1], r * [0.95, 1.08, 1][k], r * [1.1, 1, 0.86][k], { ...c, k: k ? 0.0025 : 0.006 })); }),
    cap([0, 0.02, -0.056], [0, -0.02, -0.056], 0.031, 0.031, { ...c, k: 0.012 }),
    cap([0, 0, -0.06], [0, 0, -0.104], 0.034, 0.028, { ...c, k: 0.014 }),
  ],
  THUMBS = { 1: [[0.012, 0.05, -0.014], [0.002, 0.063, 0.008], [-0.007, 0.06, 0.034]], [-1]: [[-0.03, 0.043, -0.046], [-0.047, 0.055, 0.008], [-0.016, 0.054, 0.05]] };
function gloves() {
  const P = [];
  for (const s of [-1, 1]) {
    const n = RL(s), THUMB = THUMBS[s], FA = A.armF(s), H = A.handF(s), c = { color: 0x808080 },
      arm = (name, f, L, reach, cell, tris, art, o = {}) => ({ name, cell: cell * K, span: (reach + 5 * cell) * K, center: A.mid(s, EL + L * K), slack: 4 * cell * K, tris, skin: A.armSkin(s), prims: place(FA, f.map((g) => sculptField((x, y, z) => g((-y - EL) / K, (s * x) / K, z / K) * K))), art: (x, y, z, m) => { const p = inArm(s, x, y, z), q = inFrame({ ...FA, o: [0, 0, 0] }, s, ...m); return art(...p, [-q[1], q[0], q[2]]); }, ...o });
    const ang = (u, z) => atan2(z, u), deg = (u, z) => (ang(u, z) * 180) / PI, turn = (u, z, w) => (ang(u, z) / PI) * w;
    const cup = (L, u, z) => {
        const a = deg(u, z), back = bump(a + 90, 62) + bump(a - 270, 62), wing = bump(a - 32, 34), R = 47 + back * (19 - 0.36 * abs(L + 9)) + (1 - back) * 0.3 * max(0, abs(L) - 12) + wing * 5,
          e = max(line(TOP, a) - L, L - line(LOW, a)); return plate((hypot(u, z) - R) * 0.9, e, 5, 2, 5.5) * 0.92; },
      bracR = (L) => line([[14, 51], [24, 50], [60, 49], [92, 46]], L), brac = (L, u, z) => { const d = hypot(u, z) - bracR(L); return plate(d, max(16.5 - L, L - 92), 5, 1.8, 6); },
      strapD = (L, u, z) => { const d = hypot(u, z) - bracR(L) - 3.4; return max(d, -d - 6, abs(L - 46 - 0.05 * z) - 7.5); },
      // where it is loose it lies in folds
      sleeveR = (L, a) => line([[90, 43], [112, 41], [132, 39], [150, 36], [164, 33.5], [176, 31], [186, 27], [196, 21]], L) + 1.6 * bump(L - 146 - 5 * sin(a), 5) + 2.2 * bump(L - 164 + 5 * sin(a + 1), 5) + 1.2 * bump(L - 130 - 6 * cos(a), 6),
      sleeve = (L, u, z) => max(hypot(u, z) - sleeveR(L, ang(u, z)), 90 - L, L - 192),
      cuffR = (L) => line([[74, 55], [92, 50], [112, 45.5], [126, 44]], L), cuff = (L, u, z) => { const e = max(80 - L, L - 80 - bandEdge(turn(u, z, 160))), d = hypot(u, z) - cuffR(L); return max(d - 0.8 * step(-5, -3.5, e), -d - 4, e * 0.7); },
      // the lace stands out round the top of it
      frillR = (L, a) => line([[56, 65], [70, 58.5], [80, 52.3], [84, 50.3]], L) + 1.6 * cos(a * 24) * step(82, 62, L),
      frillE = (u) => { const w = (((u + 180) % 15) + 15) % 15 - 7.5; return 25 - 5.2 * abs(w / 7.5) ** 2.2; },
      frill = (L, u, z) => { const a = ang(u, z), d = hypot(u, z) - frillR(L, a); return max(abs(d) - 2.3, L - 84, (82 - frillE(turn(u, z, 180)) - L) * 0.8) * 0.8; };
    const fine = K * 2.35, handArt = (X, Y, Z, back) => { // the way the fist is closed: from the wrist (-70 degrees) over the knuckles to the fingertips
        const v = clamp(Y / K, -41, 41);
        if (s < 0) { let a = (atan2(Z, X) * 180) / PI; if (a < -112) a += 360; return a < 212 ? at('hand', line([[-112, 0], [-70, 14], [-20, 58], [42, 97], [90, 130], [140, 165], [195, 205], [212, 214]], a), v) : at('palm', ((248 - a) / 36) * 60 + 20, v); }
        const y = v / (1 + max(0, Z)), L = line([[-0.09, 0], [0.018, 97], [0.05, 141], [0.074, 176], [0.1, 212]], Z + 0.35 * max(0, 0.02 - X) * step(0.05, 0.08, Z));
        return back || Z > 0.03 ? at('hand', L, y) : at('palm', L * 1.1, y); },
      // how far along his thumb a place is, its tip at 72, and round it
      thumbAt = (x, y, z) => { let best = 1e9, long = 0, side = 0, had = 0; for (let i = 0; i < 2; i++) { const a = THUMB[i], d = THUMB[i + 1].map((v, k) => v - a[k]), l = hypot(...d), p = [x - a[0], y - a[1], z - a[2]], t = clamp((p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) / l / l, i ? 0 : -0.5, i ? 1.4 : 1), e = p.map((v, k) => v - d[k] * t), r = hypot(...e); if (r < best) { best = r; long = had + t * l; side = e[1]; } had += l; } return at('thumb', clamp(66 - (had - long) / K, 1, 73), clamp((side / K) * 1.6, -28, 28)); };
    P.push(
      { ...A.onArm(s, A.foreArm(A.MAIL, 1.05), 0.38, 90, 0.0095, { keep: ([x, y, z]) => A.along(s)(x, y, z) < EL + 50 * K }), name: 'mail', ao: 0.75 },
      { name: 'hand', cell: fine, span: 0.17, slack: 0.02, center: H.o, tris: 1000, skin: A.only('ha' + n), prims: place(H, s < 0 ? closed(c) : open(c)),
        art: (x, y, z, m) => { const [X, Y, Z] = inFrame(H, s, x, y, z), N = inFrame({ ...H, o: [0, 0, 0] }, s, ...m); return handArt(X, Y, Z, N[0] > -0.35); } },
      { name: 'thumb', cell: fine, span: 0.075, slack: 0.012, center: [0, 1, 2].map((i) => H.o[i] + s * H.x[i] * THUMB[1][0] + H.y[i] * THUMB[1][1] + H.z[i] * THUMB[1][2]), tris: 260, skin: A.only('ha' + n),
        prims: place(H, [cap(...THUMB.slice(0, 2).map(([x, y, z]) => [s * x, y, z]), 0.0155, 0.0142, c), cap(...THUMB.slice(1).map(([x, y, z]) => [s * x, y, z]), 0.0142, 0.0118, { ...c, k: 0.004 })]), art: (x, y, z) => thumbAt(...inFrame(H, s, x, y, z)) },
      arm('sleeve', [sleeve], 140, 72, 2.7, 620, (L, u, z) => at('sleeve', turn(u, z, 125), L, 125)),
      arm('cuff', [cuff], 100, 62, 2.3, 820, (L, u, z) => at('band', turn(u, z, 160), L - 80, 160), { shine: 0.1 }),
      arm('lace', [frill], 70, 70, 2.1, 880, (L, u, z) => at('lace', turn(u, z, 180), clamp(82 - L, 0, 27), 180)),
      arm('bracer', [brac], 54, 74, 3, 360, (L, u, z) => at('bracer', turn(u, z, 155), L, 155)),
      arm('strap', [strapD], 46, 58, 2.7, 200, (L, u, z) => at('strap', turn(u, z, 150), (L - 46 - 0.05 * z) * 1.15, 150)),
      arm('buckle', [(L, u, z) => { const a = 0.55, x = -u * sin(a) + z * cos(a), d = u * cos(a) + z * sin(a) - 54.5 + (x * x) / 108, e = max(abs(x) - 10.5, abs(L - 46) - 12); return max(min(max(e, -e - 4.2), max(abs(L - 46) - 1.7, abs(x) - 9)), abs(d) - 2.4) * 0.9; }], 46, 72, 1.6, 130, (L, u, z, m) => at('copper', -u * 0.52 + z * 0.85, 13 * m[0] - 5 * (m[1] * 0.85 + m[2] * 0.52)), { shine: 0.35 }),
      arm('couter', [cup], 0, 84, 2.3, 820, (L, u, z) => at('couter', turn(u, z, 160), L, 160)),
    );
  }
  return P;
}

const make = { gloves6: gloves(), boots6: boots() },
  // the plain figure that throws the shadow
  low = (L, tris) => { const Q = L.filter((q) => q.prims); return { cell: 0.018, tris, span: 1.25, center: [0, 1.1, 0], slack: 0.05, prims: Q.flatMap((q) => q.prims), skin: (x, y, z) => { let d = 9, s; for (const q of Q) { const e = abs(eval1(q.prims, x, y, z)); if (e < d) [d, s] = [e, q.skin]; } return s(x, y, z); } }; },
  only1 = process.argv[2], pieces = {}, t = Date.now();
for (const k in make) if (!only1 || only1 === k) pieces[k] = { main: make[k], low: [low(make[k], { gloves6: 170, boots6: 260 }[k])] };
forge(import.meta.url, pieces, async () => {
  const out = only1 ? (await import('../js/mesh/butcher.js')).default : {}, tone = () => [0.2, 0.2, 0.2];
  for (const [k, g] of Object.entries(pieces)) {
    out[k] = {};
    for (const [j, L] of Object.entries(g)) { const [o, M] = finish('butcher', L, true, tone); out[k][j] = o; console.log(`${k}.${j}: ${M.p.length / 3} vertices, ${M.i.length / 3} triangles`); }
  }
  save('butcher', out, t);
});
