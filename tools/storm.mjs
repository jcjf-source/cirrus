// The Regalia of the Storm: gauntlets, winged boots and the ring, after concept-art/hero/turnaround_set_storm.jpg. What else he wears on that sheet is the
// armour he already has. Written in the painting's own pixels: q outwards from the middle of a leg, y down the page, Z towards the viewer; for the
// arms L down from the elbow, u outwards and z towards where the forearm folds. It fits the bones of js/herorig.js, so it goes with whatever else
// he owns. Run tools/skin_storm.py storm first.
import { forge, finish, sculptField, save, Raw, loft, capsule, ball, line, clamp, step, bump, mix, max, min, abs, hypot, sin, cos, atan2, PI } from './gear.mjs';
import { eval1, ell, cap, place } from './sculpt.mjs';
import { FRAMES, BONES } from '../js/herorig.js';
import * as A from './armour.mjs';

const K = 0.00163, py = (y) => 1428 - (y + 0.049) / K, my = (p) => (1428 - p) * K - 0.049, MID = 72.4, RL = A.R_L;
const form = (f, o) => sculptField((x, y, z) => f(x / K, py(y), z / K) * K, o),
  // mid: [X, y, Z]; reach and cell in pixels too. art and skin are asked in pixels
  part = ({ mid: [x, y, z = 0], reach, cell = 3, art, skin, ...o }) => ({
    cell: cell * K, span: (reach + 5 * cell) * K, center: [x * K, my(y), z * K], slack: 4 * cell * K, tris: 400, ...o,
    art: art && ((a, b, c, n) => art(a / K, py(b), c / K, n)), skin: (a, b, c) => skin(a / K, py(b), c / K, a, b, c),
  });
const any = (...f) => (x, y, z) => min(...f.map((g) => g(x, y, z)));
// a sheet th thick under the surface d, where e is negative, with a border rim higher and wide broad
const plate = (d, e, th = 5, rim = 2, wide = 6) => max(d - rim * step(-wide - 1.5, -wide + 1, e), -d - th, e * 0.8);
const chainOf = (P, f = (i) => 4) => any(...P.slice(1).map((p, i) => capsule(P[i], p, f(i), f(i + 1))));

/* ==================== BOOTS ==================== */
// where the ridge down the front of his leg was painted, and its two edges: he stands with his feet turned out
const OUTER = [[900, 270], [955, 255], [1000, 250], [1060, 246], [1100, 243], [1160, 236], [1200, 238], [1290, 243], [1325, 236], [1350, 229]],
  RIDGE = [[900, 300], [955, 290], [1000, 284], [1060, 277], [1100, 272], [1160, 269], [1200, 267], [1240, 266], [1290, 262], [1325, 255], [1350, 246], [1400, 214], [1425, 204]],
  INNER = [[900, 331], [955, 333], [1130, 334], [1160, 337], [1200, 334], [1240, 318], [1290, 303], [1325, 300], [1350, 302]],
  SIDE = [[900, 1072], [1000, 1060], [1080, 1050], [1140, 1036], [1200, 1022], [1290, 1012], [1430, 1012]],
  BACK = [[1060, 1515, 1605], [1100, 1517, 1603], [1150, 1503, 1600], [1200, 1501, 1598], [1250, 1509, 1582], [1300, 1511, 1571], [1340, 1508, 1570], [1400, 1500, 1568]],
  bk = (i) => BACK.map((r) => [r[0], r[i]]), BO = bk(1), BI = bk(2);
const WIDE = [[880, 74], [950, 62], [1010, 54], [1060, 52], [1110, 52], [1160, 50], [1200, 48], [1240, 40], [1270, 35], [1300, 33], [1340, 35], [1400, 37]];
const legArt = (Q, wide = 0, o = {}) => (x, y, z) => {
  const q = Q(x), w = line(WIDE, y) + wide, t = clamp(q / w, -1, 1), r = line(RIDGE, y), hid = step(1040, 1005, y), // the skirt hangs over the outer half
    inn = (line(INNER, y) - r - 3) * abs(t), out = -(r - line(OUTER, y) - 2) * abs(t), a = line(BO, y) + 3, b = line(BI, y) - 3;
  return { f: [r + (t < 0 ? inn : mix(out, inn, hid)), y], s: [line(SIDE, y) + z, y], b: [(a + b) / 2 - (t * (b - a)) / 2, max(y, 1075)], ...o };
};
// where nothing of the back was painted
const noBack = (art) => (x, y, z, n) => { const a = art(x, y, z, n); return { ...a, bv: 'side', b: a.s }; };
function boots() {
  const P = [{ ...part({ name: 'mail', mid: [0, 900], reach: 330, cell: 7.4, tris: 190, skin: () => 0, prims: A.inHips([ell(0.172, 0.12, 0.13, { p: [0, -0.02, -0.005], ...A.MAIL }), ell(0.086, 0.09, 0.07, { p: [0.08, -0.07, -0.05], ...A.MAIL, k: 0.04, mirror: true }), cap([0.106, -0.06, 0], [0.118, -0.535, -0.004], 0.108, 0.074, { ...A.MAIL, mirror: true, k: 0.03 })]) }), skin: A.legSkin, ao: 0.75 }];
  for (const s of [-1, 1]) {
    const n = RL(s), Q = (x) => s * x - MID, leg = (f) => form((x, y, z) => f(Q(x), y, z)),
      ankle = (x, y) => A.two('sn' + n, 'ft' + n, step(1352, 1392, y)),
      on = (name, bone, prims, mid, reach, cell, tris, o) => part({ name, prims, mid: [s * (MID + mid[0]), mid[1], mid[2]], reach, cell, tris, skin: typeof bone === 'string' ? A.only(bone + n) : bone, art: legArt(Q), ...o });
    const calf0 = loft([[1080, 0, 47, -55, 45], [1120, 0, 49, -66, 42], [1150, 0, 50, -71, 38], [1180, 0, 49, -66, 35], [1210, 0, 46, -60, 35], [1240, 0, 40, -53, 37], [1270, 0, 35, -46, 38], [1300, 0, 32, -40, 37], [1340, 0, 33, -39, 36], [1390, 0, 36, -42, 38]], { soft: 6 }),
      // the front half laps over the back one, and comes to an edge down the middle
      calf = (q, y, z) => calf0(q, y, z) - 5 * max(0, 1 - abs(q) / 11) * step(0, 16, z) - 2.4 * step(-17, -13, z),
      strap = (y0, h, z0) => (q, y, z) => { const d = calf0(q, y, z) - 3.2; return max(d, -d - 6, abs(y - y0) - h, z - z0); };
    // plates that end in a point at the front: how far a place is above such an edge
    const vee = (y0, k, z0) => (q, y, z) => max(y - y0 + k * hypot(q, 0.55 * max(0, 26 - z)), 1095 - y, z0 - z);
    const thigh = (q, y, z) => { const t = clamp((1076 - y) / 211); return hypot(q + 2.4 * t, z - 7 * t) - mix(49, 73, t ** 0.8) - 6 * max(0, 1 - abs(q) / 16) * step(0, 30, z); },
      // one plate, stepped where the painted edges run: edges of its own would never lie quite under those
      cuisse = (q, y, z) => { const a = hypot(q, 0.35 * max(0, 40 - z)); let p = -99, up = 0; for (const y0 of [880, 917, 958, 1007]) { const v = y - y0 - (y0 > 1000 ? 0.64 : 0.8) * a; if (v > 0 || p < -98) [p, up] = [v, up || v]; }
        const d = thigh(q, y, z) - 2 - 5 * step(-1, 7, p) * step(52, 8, p); return max(d, -d - 6, -up * 0.75, y - 1048, -z - 12); };
    // the knee: four faces that meet in a cross, and a fan of two lobes on the outside
    const cop0 = (q, y, z) => max(ball(0, 1082, 20, 57, 72, 53)(q, y, z), (abs(q) * 0.4 + z - 77 + 0.36 * abs(y - 1088)) * 0.86),
      copE = (q, y, z) => { const a = abs(q) + 0.45 * max(0, 22 - z); return max(1029 + 0.5 * a - y, y - 1138 + 0.62 * a, -13 - z); },
      fan = (q, y, z) => { const e = min(hypot(y - 1048, z + 30) - 23, hypot(y - 1092, z + 35) - 25, max(abs(y - 1072 + 0.1 * z) - 21, abs(z + 6) - 30)), d = abs(q - 53 - 0.13 * max(0, -14 - z)) - 2.4; return max(d - 1.4 * step(-5.5, -3.5, e), e * 0.9); };
    // the foot: a pointed shoe of lames under the cuff
    const sm = (u, v, k) => { const t = max(0, k - abs(u - v)) / k; return min(u, v) - t * t * k * 0.25; },
      shoe = (q, y, z) => { const a = capsule([0, 1340, -7], [0, 1386, -13], 35, 38)(q, y, z), b = capsule([0, 1386, -15], [0, 1398, 72], 37, 34)(q, y, z), c = capsule([0, 1400, 72], [0, 1418, 146], 32, 8)(q, y, z), h = capsule([0, 1360, 26], [0, 1410, 140], 6, 3)(q, y, z); return sm(sm(sm(a, b, 14), c, 14), h, 18); },
      foot = (q, y, z) => { const w = (z - 42 + 0.42 * (y - 1395) + 0.2 * abs(q)) / 19; return max(shoe(q, y, z) + (w > 0 && w < 4 ? 2.6 * step(0, 0.82, w - Math.floor(w)) * step(1, 0.86, w - Math.floor(w)) - 1 : 0) - 1.5 * step(1417, 1419, y), y - 1428, 1330 - y); },
      CT = [[-46, 1322], [-20, 1343], [-14, 1343], [44, 1299]], CB = [[-46, 1343], [-30, 1360], [-14, 1377], [58, 1337]],
      cuff = (q, y, z) => { const peak = 7 * max(0, 1 - abs(q) / 34) * step(10, 30, z), e = max(line(CT, z) - peak - y, y - line(CB, z) + 0.6 * peak), d = min(shoe(q, y, z), calf0(q, y, z) - 2) - 5 - 4 * max(0, 1 - abs(q) / 12) * step(0, 16, z); return plate(d, e, 6, 2.2, 5); };
    // a wing on either side of the ankle, seven feathers and the arm of it, spreading outwards behind him
    const wing = (o) => {
      const at = (X, y, up = 0) => { const z = X - 1012, t = clamp((-26 - z) / 66); return [o * (39 + 24 * t ** 1.5 + up), y, z]; },
        tips = [[922, 1263], [921, 1286], [925, 1309], [933, 1330], [944, 1346], [955, 1358], [966, 1367]],
        base = [[960, 1300], [972, 1312], [979, 1324], [984, 1335], [987, 1345], [988, 1353], [989, 1360]],
        feathers = tips.map(([X, y], i) => { const [bx, bY] = base[i], m = at(mix(bx, X, 0.55), mix(bY, y, 0.55) + 4 - 0.5 * i, 0.7 * (i % 2)); return any(capsule(at(bx, bY, 0.7 * (i % 2)), m, 5.4, 6), capsule(m, at(X, y, 0.7 * (i % 2)), 6, 1.2)); }),
        arm = chainOf([[997, 1352], [996, 1334], [988, 1318], [975, 1307], [955, 1294], [940, 1281]].map(([X, y]) => at(X, y, 1)), (i) => [4.6, 4.8, 5, 4.8, 4, 2.6][i]),
        thin = (q, y, z) => abs(q - o * (39 + 24 * clamp((-26 - z) / 66) ** 1.5)) - 2.4;
      return [leg((q, y, z) => min(max(any(...feathers)(q, y, z), thin(q, y, z)), arm(q, y, z))), leg((q, y, z) => { const r = hypot(y - 1363, z + 13), d = o * q - 40; return max(r - 16, abs(d) - 3.4 - 1.6 * step(11, 13, r) - 2 * step(7, 5, r)); })];
    };
    // seen from anywhere, a wing is what it is from the side
    const wingArt = (x, y, z) => ({ view: 'side', f: [1012 + z, y] });
    P.push(
      on('cuisse', 'th', [leg(cuisse)], [0, 965, 10], 118, 3, 1300, { art: noBack(legArt(Q)) }),
      on('greave', ankle, [leg((q, y, z) => max(calf(q, y, z), 1090 + 32 * step(-18, -13, z) - y, y - 1345)), leg(strap(1140, 8, -26)), leg(strap(1191, 7, -6)), leg(strap(1306, 7, -6))], [0, 1225, -8], 128, 3, 950),
      on('knee lames', 'sn', [leg((q, y, z) => plate(calf(q, y, z) - 4 - 3 * step(1170, 1220, y), vee(1221, 0.86, -28)(q, y, z), 5)), leg((q, y, z) => plate(calf(q, y, z) - 9 - 4 * step(1125, 1172, y), vee(1174, 0.74, -24)(q, y, z), 6))], [0, 1155, 10], 82, 2.7, 760, { art: noBack(legArt(Q)) }),
      on('cop', 'sn', [leg((q, y, z) => plate(cop0(q, y, z), copE(q, y, z), 8, 2.2)), leg(fan)], [0, 1080, 10], 84, 2.6, 960, { art: noBack(legArt(Q)) }),
      on('knee strap', 'sn', [leg((q, y, z) => { const d = hypot(q, z + 2) - 51; return max(abs(d) - 3, abs(y - 1083) - 9, z + 6); })], [0, 1083, -25], 62, 3, 130),
      on('foot', ankle, [leg(foot)], [0, 1385, 46], 116, 2.9, 900, { art: (x, y, z, m) => { const a = legArt(Q)(x, y, z), at = [a.s[0], y + 13 * max(0, 1 - abs(Q(x)) / 34) * step(20, 50, z)]; return { ...a, view: 'side', f: at, s: at }; } }),
      on('cuff', 'sn', [leg(cuff)], [0, 1338, 0], 72, 2.6, 620),
      ...[1, -1].map((o) => on('wing', 'sn', wing(o), [o * 46, 1318, -45], 64, 1.7, 620, { art: wingArt })),
    );
  }
  return P;
}

/* ==================== GAUNTLETS ==================== */
const EL = 0.315, inArm = (s, x, y, z) => { const F = FRAMES[BONES['ua' + RL(s)]], p = [x - F.o[0], y - F.o[1], z - F.o[2]], d = (a) => p[0] * a[0] + p[1] * a[1] + p[2] * a[2]; return [(-d(F.y) - EL) / K, (s * d(F.x)) / K, d(F.z) / K]; },
  armF = (L, u) => [185 - 0.298 * L - 0.954 * u, 600 + 0.954 * L - 0.298 * u],
  armS = (L, z) => [1003 + 0.318 * L + 0.948 * z, 605 + 0.948 * L - 0.318 * z],
  armB = (L, u) => [1455 - 0.214 * L - 0.977 * u, 605 + 0.977 * L - 0.214 * u];
const round = [-135, -90, -45, 0, 20, 35, 60, 90, 130, 180, 225],
  TOP = [-28, -40, -30, -28, -50, -42, -25, -13, -14, -20, -28].map((v, i) => [round[i], v]), LOW = [36, 34, 33, 24, 28, 25, 13, 7, 14, 36, 36].map((v, i) => [round[i], v]);
// an open hand, as he has it in js/mesh/hero.js: thumb along +Y, palm towards -X on his left
const easy = (c) => [
  ell(0.021, 0.046, 0.047, { p: [0.03, 0.002, -0.022], ...c }),
  ...[0, 1, 2, 3].flatMap((i) => { const l = [0.94, 1.04, 1, 0.82][i], r = i === 3 ? 0.0105 : 0.012, Y = 0.036 - i * 0.0235, P = [[0.034, 0.018], [0.031, 0.05], [0.014, 0.077], [-0.008, 0.085]].map(([x, z]) => [x, Y * (1 + z), 0.018 + (z - 0.018) * l]); return [0, 1, 2].map((k) => cap(P[k], P[k + 1], r * (1 - k * 0.1), r * (0.92 - k * 0.12), { ...c, k: k ? 0.003 : 0.008 })); }),
  cap([0.022, 0.04, -0.035], [0.004, 0.062, 0.0], 0.0155, 0.013, { ...c, k: 0.012 }),
  cap([0.004, 0.062, 0.0], [-0.006, 0.058, 0.032], 0.0125, 0.0105, { ...c, k: 0.004 }),
];
function gloves() {
  const P = [];
  for (const s of [-1, 1]) {
    const n = RL(s), F = A.armF(s), H = A.handF(s),
      arm = (name, f, L, reach, cell, tris, art, o = {}) => ({ name, cell: cell * K, span: (reach + 5 * cell) * K, center: A.mid(s, EL + L * K), slack: 4 * cell * K, tris, skin: A.armSkin(s), prims: place(F, f.map((g) => sculptField((x, y, z) => g((-y - EL) / K, (s * x) / K, z / K) * K))), art: (x, y, z, m) => art(...inArm(s, x, y, z), m), ...o });
    const cup = (L, u, z) => {
        let a = (atan2(z, u) * 180) / PI; if (a < -135) a += 360;
        const back = bump(a + 90, 62) + bump(a - 270, 62), wing = bump(a - 32, 34), R = 47 + back * (19 - 0.42 * abs(L + 9)) + (1 - back) * 0.3 * max(0, abs(L) - 12) + wing * 6,
          e = max(line(TOP, a) - L, L - line(LOW, a)); return plate((hypot(u, z) - R) * 0.9, e, 5, 2, 5.5) * 0.92; },
      tubeR = (L) => line([[45, 45], [70, 43], [110, 37], [172, 30], [182, 31]], L), tube = (L, u, z) => max(hypot(u, z) - tubeR(L), 44 - L, L - 180),
      strap = (l) => (L, u, z) => max(abs(hypot(u, z) - tubeR(L) - 1) - 3.6, abs(L - l) - 6.5),
      guard = (L, u, z) => { const zz = max(z - line([[20, 47], [62, 48], [114, 40], [173, 37]], L), line([[20, -47], [68, -45], [118, -33], [173, -33]], L) - z), e = max(23 + 0.95 * abs(z) - L, L - 183 + 0.25 * abs(z), zz, 4 - u), d = hypot(u, 0.86 * z) - line([[23, 59], [66, 54], [120, 45], [173, 38], [183, 40]], L) - 3.5 * max(0, 1 - abs(z) / 14); return plate(d * 0.95, e, 5, 1.9, 5); };
    // the guard hides half of the arm from the front and from behind: the half that shows goes round it
    const under = (l, u) => { const L = min(l, 166); const t = clamp((u + 43) / 86); return { view: 'armF', f: armF(L, mix(line([[60, -44], [100, -40], [150, -31], [180, -27]], L), -13, t)), bv: 'armB', b: armB(L, mix(line([[60, -38], [100, -36], [150, -25], [180, -22]], L), -2, t)) }; };
    // the hand from the outside, laid round the fist from the wrist to the fingertips and back
    const iron = { color: 0x808080 }, fistArt = (x, y, z) => { const p = [x - H.o[0], y - H.o[1], z - H.o[2]], d = (a) => p[0] * a[0] + p[1] * a[1] + p[2] * a[2], X = s * d(H.x), Y = d(H.y), Z = d(H.z); let a = (atan2(Z, X) * 180) / PI; if (a < -70) a += 360; const t = a < 205 ? (a + 70) / 275 : (290 - a) / 85; return { view: 'armS', f: armS(186 + 104 * t, clamp(Y / K, -32, 34)) }; },
      openArt = (x, y, z) => { const [L, u, zz] = inArm(s, x, y, z); return { view: 'armS', f: armS(min(L, 299), zz) }; };
    P.push(
      { ...A.onArm(s, A.foreArm(A.MAIL, 1.05), 0.38, 90, 0.0095, { keep: ([x, y, z]) => A.along(s)(x, y, z) < EL + 60 * K }), name: 'mail', ao: 0.75 },
      { name: 'hand', cell: 0.0046, span: 0.16, slack: 0.02, center: H.o, tris: s < 0 ? 620 : 900, skin: A.only('ha' + n), art: s < 0 ? fistArt : openArt,
        prims: place(H, [...(s < 0 ? A.fist(iron, 1.06) : easy(iron)), ...(s < 0 ? [cap([0, 0.03, -0.058], [0, -0.026, -0.058], 0.031, 0.031, { ...iron, k: 0.012 })] : [cap([0.004, 0, -0.1], [0.02, 0, -0.045], 0.036, 0.029, { ...iron, k: 0.01 }), ...[0, 1, 2].map((i) => sculptField((x, y, z) => { const e = abs(z + 0.045 - i * 0.02) - 0.011; return max(abs(hypot((x - 0.022) * 1.5, y - 0.002) - 0.055 - 0.18 * (z + 0.045 - i * 0.02)) - 0.0045, e, 0.012 - x); }))])]) },
      arm('vambrace', [tube, strap(82), strap(136)], 112, 86, 3, 420, under),
      arm('guard', [guard], 104, 96, 2.6, 640, (L, u, z) => { const hi = line([[20, 44], [62, 45], [114, 36.5], [173, 34]], L), lo = line([[20, -44], [68, -42], [118, -29.5], [173, -30]], L); return { view: 'armS', f: armS(min(L, 179 - 0.25 * abs(z)), clamp(z, lo, hi)) }; }),
      arm('couter', [cup], 0, 84, 2.2, 1300, (L, u, z) => ({ view: 'armF', f: armF(L, u), sv: u > 0 ? 'armS' : 'armF', s: u > 0 ? armS(L, z) : armF(L, u), bv: 'armB', b: armB(L, u) })),
    );
  }
  return P;
}

/* ==================== THE RING, on the middle finger of his open hand ==================== */
function ring() {
  const H = A.handF(1), m = new Raw(false), N = 28, at = [0.0325, 0.0128, 0.034], g = [],
    // seen from the front of the eye and round to the back: how wide it is, how far out, and where that was painted
    band = [[0, 0.0098, 0.0205], [22, 0.0098, 0.02], [38, 0.0078, 0.0182], [70, 0.0056, 0.0168], [180, 0.0042, 0.0162]], way = [[0, 2307, 602], [38, 2180, 690], [60, 2165, 803], [100, 2140, 920], [180, 2200, 1000]];
  const w = (a, i) => line(band.map((r) => [r[0], r[i]]), a), p = (a, i) => line(way.map((r) => [r[0], r[i]]), a);
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * 360 - 180, a = abs(t), c = cos((t * PI) / 180), q = sin((t * PI) / 180);
    g.push([-1, -0.72, 0, 0.72, 1, 1, -1].map((b, k) => { const r = k > 4 ? 0.0138 : w(a, 2) - (abs(b) === 1 ? 0.0022 : 0) + (k === 2 && a < 20 ? 0.0012 : 0), v = [at[0] + c * r - 0.002, at[1] + q * r, at[2] + b * w(a, 1)];
      const nn = k > 4 ? -1 : 1, N3 = [c * nn, q * nn, k < 5 ? b * 0.35 : 0];
      m.v([H.o[0] + v[0] * H.x[0] + v[1] * H.y[0] + v[2] * H.z[0], H.o[1] + v[0] * H.x[1] + v[1] * H.y[1] + v[2] * H.z[1], H.o[2] + v[0] * H.x[2] + v[1] * H.y[2] + v[2] * H.z[2]], [0, 1, 2].map((e) => N3[0] * H.x[e] + N3[1] * H.y[e] + N3[2] * H.z[e]), 0x888888, [[BONES.haL, 1]]);
      return { i: m.mesh.p.length / 3 - 1, f: a <= 38 ? [2307 + (t / 38) * 150 + b * 42, 602 - (t / 38) * 88 + b * 128] : [p(a, 1) + b * 60, p(a, 2) + b * 18] }; }));
  }
  const F = g.flat();
  for (let i = 0; i < N; i++) for (let j = 0; j < 7; j++) { const [a, b, c, d] = [g[i][j].i, g[i + 1][j].i, g[i + 1][(j + 1) % 7].i, g[i][(j + 1) % 7].i]; m.t(a, b, c); m.t(a, c, d); }
  return { name: 'ring', raw: m.mesh, shine: 0.25, art: (x, y, z, n, v) => ({ view: 'ring', f: F[v].f }) };
}

const make = { gloves4: gloves(), boots4: boots() },
  // the plain figure that throws the shadow
  low = (L, tris) => { const Q = L.filter((q) => q.prims); return { cell: 0.018, tris, span: 1.25, center: [0, 1.1, 0], slack: 0.05, prims: Q.flatMap((q) => q.prims), skin: (x, y, z) => { let d = 9, s; for (const q of Q) { const e = abs(eval1(q.prims, x, y, z)); if (e < d) [d, s] = [e, q.skin]; } return s(x, y, z); } }; },
  only1 = process.argv[2], pieces = {}, t = Date.now();
for (const k in make) if (!only1 || only1 === k) pieces[k] = { main: make[k], low: [low(make[k], { gloves4: 170, boots4: 260 }[k])] };
forge(import.meta.url, pieces, async () => {
  const out = only1 ? (await import('../js/mesh/storm.js')).default : {};
  for (const [k, g] of Object.entries(pieces)) {
    out[k] = {};
    for (const [j, L] of Object.entries(g)) { const [o, M] = finish('storm', L, true); out[k][j] = o; console.log(`${k}.${j}: ${M.p.length / 3} vertices, ${M.i.length / 3} triangles`); }
  }
  out.ring = { main: finish('storm', [ring()], true)[0] };
  save('storm', out, t);
});
