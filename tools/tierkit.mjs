// What the Gladiator's own three suits share (pit.mjs, duskborn.mjs, sovereign.mjs), after concept-art/hero/turnaround_tier_*.jpg. As in condemned.mjs all is
// written in the painting's own pixels: X from the middle of him, y down the page, Z towards the viewer; q is X counted outwards, or outwards from
// the middle of a leg; on an arm L is down from the elbow, u outwards and z to where it folds. It fits the bones of js/herorig.js, so every piece goes
// with whatever else he owns. The champion and the sovereign were painted over one drawing: their legs, arms and shoulders are made here for both.
import { forge, finish, sculptField, links, save, Raw, loft, outline, capsule, ball, line, clamp, step, bump, mix, max, min, abs, hypot, sin, cos, atan2, PI } from './gear.mjs';
import { eval1, ell, cap, place } from './sculpt.mjs';
import { FRAMES, BONES } from '../js/herorig.js';
import * as A from './armour.mjs';
export * from './gear.mjs';
export { eval1, ell, cap, place } from './sculpt.mjs';
export { A };

export const K = 0.00163, S2 = [-1, 1], RL = A.R_L, EL = 0.315;
export const any = (...f) => (x, y, z) => min(...f.map((g) => g(x, y, z)));
// a sheet th thick under the surface d, where e is negative, with a border rim higher and wide broad
export const plate = (d, e, th = 5, rim = 2, wide = 6) => max(d - rim * step(-wide - 1.5, -wide + 1, e), -d - th, e * 0.8);
export const only = (b) => () => ({ [BONES[b]]: 1 });
export const smooth = (P, n = 6) => { const O = []; for (let i = 0; i < P.length - 1; i++) { const [a, b, c, d] = [P[max(0, i - 1)], P[i], P[i + 1], P[min(P.length - 1, i + 2)]]; for (let j = 0; j < n; j++) { const t = j / n; O.push(b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t ** 3))); } } O.push(P.at(-1)); return O; };
// a horn or a spike along points [x, y, z, r]
export const horn = (P, n = 3, k = 0.85) => { const H = smooth(P, n); return any(...H.slice(1).map((b, i) => capsule(H[i].slice(0, 3), b.slice(0, 3), H[i][3], b[3]))); };
export const melt = (u, v, k) => { const t = max(0, k - abs(u - v)) / k; return min(u, v) - t * t * k * 0.25; };
// what hangs from the belt: held to the waist at the top, on a bone of its own further down
export const hang = (bone) => (b) => (b > A.HP + 0.07 ? A.spine(0, b) : A.two('hips', bone, step(0, -0.11, b - A.HP)));

// floor: the row his soles stand on. C and B: the middle of him from the front and from behind. T: where Z is 0 from the side, for his head and trunk
// mail: where rings enough were painted to cover the rest of him with, [view, x, y, wide, high]
export function studio({ floor, C, B, T, mail: [mv, mx, my0, mw, mh] }) {
  const py = (y) => floor - (y + 0.049) / K, my = (p) => (floor - p) * K - 0.049;
  const form = (f, o) => sculptField((x, y, z) => f(x / K, py(y), z / K) * K, o),
    // mid: [X, y, Z]; reach and cell in pixels too. art and skin are asked in pixels
    part = ({ mid: [x, y, z = 0], reach, cell = 3, art, skin, ...o }) => ({
      cell: cell * K, span: (reach + 5 * cell) * K, center: [x * K, my(y), z * K], slack: 4 * cell * K, tris: 400, ...o,
      art: art && ((a, b, c, n) => art(a / K, py(b), c / K, n)), skin: (a, b, c) => skin(a / K, py(b), c / K, a, b, c),
    });
  // the trunk, wrapped: what faces sideways takes the picture from a little further in, so that nothing is smeared
  const wrapX = (x, z, hx, hz) => { const a = min(PI / 2, abs(atan2(x / hx, abs(z) / hz))); return Math.sign(x) * hx * mix(sin(a), a / (PI / 2), 0.55) * min(1.02, hypot(x / hx, z / hz)); };
  const wrapped = (wide, hz = 104, top = -1e9) => (x, y, z) => { const v = max(y, top), w = line(wide, y), at = clamp(wrapX(x, z, w, hz), -w, w); return z >= 0 ? { f: [C + at, v] } : { view: 'back', f: [B - at, v], b: [B - at, v] }; };
  // chains run through points [X, y, Z], a link every pitch
  const run = (P, closed) => {
    const Q = closed ? [...P, P[0]] : P, L = [0];
    for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + hypot(...Q[i].map((v, k) => v - Q[i - 1][k])));
    return [L.at(-1), (t) => { const s = clamp(t) * L.at(-1); let i = 1; while (i < Q.length - 1 && L[i] < s) i++; const u = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), [x, y, z] = Q[i].map((v, k) => mix(Q[i - 1][k], v, u)); return [x * K, my(y), z * K]; }];
  };
  const reskin = (m, skin) => { m.j = []; m.w = []; for (let i = 0; i < m.p.length; i += 3) { const t = Object.entries(skin(m.p[i] / K, py(m.p[i + 1]), m.p[i + 2] / K, m.p[i], m.p[i + 1], m.p[i + 2])).sort((a, b) => b[1] - a[1]).slice(0, 4), s = t.reduce((a, b) => a + b[1], 0); for (let k = 0; k < 4; k++) { m.j.push(t[k] ? +t[k][0] : 0); m.w.push(t[k] ? t[k][1] / s : 0); } } return m; };
  const iron = (x, y, z, n) => ({ view: 'chain', f: [8, 4 + 54 * clamp(0.45 + 0.45 * n[1] + 0.25 * n[2]) ** 1.3] });
  const chain = (name, lines, skin, { pitch = 13.6, thick = 0.205, around = 8, wide = 0.55, sides = 4 } = {}) => {
    const m = new Raw(false);
    for (const [P, closed] of lines) { const [l, f] = run(P, closed), n = closed ? 2 * Math.round(l / pitch / 2) : Math.round(l / pitch); links(m, f, n, (l / n) * K * 1.09, wide, thick, around, sides); }
    return { name, raw: reskin(m.mesh, skin), art: iron };
  };
  // cloth or mail one layer thick, hung round the hips between two bearings: hem and R as [bearing or y, value]
  const sheet = ({ name, from, to, n = 28, rows = 6, top = 700, hem, R, fold = 3, bone, art, squash = 0.86 }) => {
    const m = new Raw(false), g = [];
    for (let i = 0; i <= n; i++) { const a = mix(from, to, i / n), e = hem(a); g.push(Array.from({ length: rows + 1 }, (_, j) => { const y = mix(top, e, j / rows), r = line(R, y) + fold * sin(a * 9 + 1) * (j / rows), p = [sin(a) * r, y, cos(a) * r * squash]; return m.v([p[0] * K, my(y), p[2] * K], [sin(a), 0.05, cos(a) / squash], 0x888888, Object.entries(hang(bone(a))(my(y))).map(([b, w]) => [+b, w])); })); }
    for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { m.t(g[i][j], g[i + 1][j + 1], g[i + 1][j]); m.t(g[i][j], g[i][j + 1], g[i + 1][j + 1]); }
    return { name, raw: m.mesh, art: (x, y, z, k) => art(x / K, py(y), z / K, k) };
  };
  // the painted rings, laid on from whichever side a place faces, there and back again so that no edge shows
  const back = (v, w) => { const t = v / w, i = Math.floor(t), f = t - i; return [w * (i % 2 ? 1 - f : f), i]; },
    rings = (x, y, z, n) => { const side = abs(n[0]) > abs(n[2]), [u, i] = back((side ? z : x) / K, mw), [v, j] = back(-y / K, mh); return { tag: `${side} ${i} ${j}`, view: mv, f: [mx + u, my0 + v], matte: 0.45 }; };
  return { floor, C, B, T, py, my, form, part, wrapped, chain, sheet, run, rings };
}

/* ==================== HANDS: hide and steel, open on the left and closed on the right ==================== */
export const inFrame = (F, s, x, y, z) => { const p = [x - F.o[0], y - F.o[1], z - F.o[2]], d = (a) => p[0] * a[0] + p[1] * a[1] + p[2] * a[2]; return [s * d(F.x), d(F.y), d(F.z)]; },
  inArm = (s, x, y, z) => { const [u, v, w] = inFrame(FRAMES[BONES['ua' + RL(s)]], s, x, y, z); return [(-v - EL) / K, u / K, w / K]; };
const F = 1.05,
  FINGER = (i) => { const l = [0.94, 1.04, 1, 0.82][i], Y = 0.036 - i * 0.0235; return [[0.034, 0.018], [0.031, 0.05], [0.014, 0.077], [-0.008, 0.085]].map(([x, z]) => [x, Y * (1 + z), 0.018 + (z - 0.018) * l]); },
  open = (c) => [
    ell(0.0215, 0.046, 0.047, { p: [0.03, 0.002, -0.022], ...c }),
    ...[0, 1, 2, 3].flatMap((i) => { const r = (i === 3 ? 0.0105 : 0.012) * F, P = FINGER(i); return [0, 1, 2].map((k) => cap(P[k], P[k + 1], r * (1.1 - k * 0.06), r * (0.98 - k * 0.1), { ...c, k: k ? 0.0015 : 0.006 })); }),
    ...[0, 1, 2, 3].map((i) => cap([0.036, FINGER(i)[0][1], 0.012], [0.053, FINGER(i)[0][1], 0.016], 0.0125, 0.002, { ...c, k: 0.002 })),
    cap([0.022, 0.03, -0.035], [0.012, 0.05, -0.014], 0.0155, 0.0145, { ...c, k: 0.012 }),
    cap([0.006, 0, -0.1], [0.02, 0, -0.045], 0.034, 0.029, { ...c, k: 0.012 }),
  ],
  // closed on the hilt: each finger bends at its joints instead of running round it
  closed = (c) => [
    ell(0.0355, 0.049, 0.05, { p: [0, -0.002, -0.045], ...c }),
    ...[0, 1, 2, 3].flatMap((i) => { const y = 0.036 - i * 0.0243, R = i === 3 ? 0.0435 : [0.0475, 0.049, 0.048][i], r = i === 3 ? 0.0125 : 0.0145, P = [-0.5, 1.02, 2.2, 3.35].map((a) => [-cos(a) * R * (a < 0 ? 0.86 : 1), y, sin(a) * R + 0.002]); return [...[0, 1, 2].map((k) => cap(P[k], P[k + 1], r * [0.95, 1.08, 1][k], r * [1.1, 1, 0.86][k], { ...c, k: k ? 0.002 : 0.005 })), cap([-0.03, y, 0.034], [-0.043, y, 0.049], 0.0125, 0.002, { ...c, k: 0.002 })]; }),
    cap([0, 0.02, -0.056], [0, -0.02, -0.056], 0.031, 0.031, { ...c, k: 0.012 }),
    cap([0, 0, -0.06], [0, 0, -0.104], 0.034, 0.028, { ...c, k: 0.014 }),
  ],
  THUMBS = { 1: [[0.012, 0.05, -0.014], [0.002, 0.063, 0.008], [-0.007, 0.06, 0.034]], [-1]: [[-0.03, 0.043, -0.046], [-0.047, 0.055, 0.008], [-0.016, 0.054, 0.05]] };
// back(h, v): where on the sheet the back of the hand lies, h from the wrist (0) over the knuckles (0.45) to the fingertips (1), v from the little finger (-1) to the
// thumb's side (1). thumb(h): the same down the middle of his thumb
export function hand(s, { back, thumb }) {
  const n = RL(s), H = A.handF(s), TH = THUMBS[s], c = { color: 0x808080 }, fine = K * 2.35,
    palm = (a, b) => ({ view: 'palm', f: [2110 + clamp(a, -30, 30), 1230 + clamp(b, -30, 30)] }),
    on = (h, v) => ({ view: 'hand', f: back(clamp(h), clamp(v, -1, 1)) });
  const art = (X, Y, Z, out) => {
    const v = clamp(Y / K / 33, -1, 1);
    if (s < 0) { let a = (atan2(Z, X) * 180) / PI; if (a < -112) a += 360; return a < 212 ? on(line([[-112, 0], [-70, 0.03], [-20, 0.2], [42, 0.45], [90, 0.62], [140, 0.8], [195, 0.96], [212, 1]], a), v) : palm(a - 230, Y / K); }
    const h = line([[-0.09, 0], [0.018, 0.45], [0.05, 0.68], [0.074, 0.84], [0.1, 1]], Z + 0.35 * max(0, 0.02 - X) * step(0.05, 0.08, Z));
    return out ? on(h, v / (1 + 2.4 * max(0, Z))) : palm(Z / K, Y / K);
  };
  const thumbAt = (x, y, z, m) => { let best = 1e9, at = 0; for (let i = 0; i < 2; i++) { const a = TH[i], d = TH[i + 1].map((v, k) => v - a[k]), l = hypot(...d), p = [x - a[0], y - a[1], z - a[2]], t = clamp((p[0] * d[0] + p[1] * d[1] + p[2] * d[2]) / l / l, i ? 0 : -0.4, i ? 1.4 : 1), r = hypot(...p.map((v, k) => v - d[k] * t)); if (r < best) { best = r; at = (i + t) / 2; } } return { view: 'hand', f: thumb(clamp(at), clamp((s < 0 ? -m[0] : m[0]) * 0.8, -0.8, 0.8)) }; };
  return [
    { name: 'hand', cell: fine, span: 0.17, slack: 0.02, center: H.o, tris: 1000, skin: only('ha' + n), prims: place(H, s < 0 ? closed(c) : open(c)),
      art: (x, y, z, m) => { const [X, Y, Z] = inFrame(H, s, x, y, z), N = inFrame({ ...H, o: [0, 0, 0] }, s, ...m); return art(X, Y, Z, N[0] > -0.2 || (Z > 0.05 && N[0] > -0.6)); } },
    { name: 'thumb', cell: fine, span: 0.075, slack: 0.012, center: [0, 1, 2].map((i) => H.o[i] + s * H.x[i] * TH[1][0] + H.y[i] * TH[1][1] + H.z[i] * TH[1][2]), tris: 260, skin: only('ha' + n),
      prims: place(H, [cap(...TH.slice(0, 2).map(([x, y, z]) => [s * x, y, z]), 0.0165, 0.0148, c), cap(...TH.slice(1).map(([x, y, z]) => [s * x, y, z]), 0.0145, 0.011, { ...c, k: 0.002 })]), art: (x, y, z, m) => thumbAt(...inFrame(H, s, x, y, z), inFrame({ ...H, o: [0, 0, 0] }, s, ...m)) },
  ];
}
// a piece of an arm: f(L, u, z) in pixels, art(L, u, z, normal in the same three)
export const armPart = (s) => (name, f, L, reach, cell, tris, art, o = {}) => {
  const FA = A.armF(s);
  return { name, cell: cell * K, span: (reach + 5 * cell) * K, center: A.mid(s, EL + L * K), slack: 4 * cell * K, tris, skin: A.armSkin(s), prims: place(FA, f.map((g) => sculptField((x, y, z) => g((-y - EL) / K, (s * x) / K, z / K) * K))),
    art: art && ((x, y, z, m) => { const q = inFrame({ ...FA, o: [0, 0, 0] }, s, ...m); return art(...inArm(s, x, y, z), [-q[1], q[0], q[2]]); }), ...o };
};
export const mailArm = (st, s, to) => ({ art: st.rings, ...A.onArm(s, A.foreArm(A.MAIL, 1.05), 0.38, 90, 0.0095, { keep: ([x, y, z]) => A.along(s)(x, y, z) < EL + to * K }), name: 'mail', ao: 0.75 });
export const mailLegs = (st, r1 = 0.108, r0 = 0.074) => ({ ...st.part({ name: 'mail', mid: [0, 935], reach: 330, cell: 7.4, tris: 190, skin: () => 0, prims: A.inHips([ell(0.172, 0.12, 0.13, { p: [0, -0.02, -0.005], ...A.MAIL }), ell(0.086, 0.09, 0.07, { p: [0.08, -0.07, -0.05], ...A.MAIL, k: 0.04, mirror: true }), cap([0.106, -0.06, 0], [0.118, -0.535, -0.004], r1, r0, { ...A.MAIL, mirror: true, k: 0.03 })]) }), art: st.rings, skin: A.legSkin, ao: 0.75 });

/* ==================== PLATED LEGS ==================== */
// where the ridge down the front of his leg was painted, how far from the middle of him, and its two edges: he stands with his feet turned out
const RIDGE = [[880, 90], [920, 96], [965, 101], [1012, 107], [1040, 110], [1100, 118], [1150, 119], [1185, 124], [1227, 126], [1345, 137], [1380, 143], [1420, 165], [1455, 182]],
  OUTER = [[880, 122], [960, 124], [1000, 142], [1040, 151], [1100, 152], [1150, 160], [1200, 158], [1250, 155], [1300, 150], [1340, 155], [1375, 170], [1455, 200]],
  INNER = [[880, 66], [1000, 66], [1040, 63], [1100, 61], [1150, 60], [1200, 63], [1250, 72], [1300, 81], [1340, 85], [1380, 84], [1455, 110]],
  BO = [[930, 147], [1000, 152], [1040, 148], [1150, 157], [1200, 158], [1250, 154], [1300, 150], [1345, 156], [1400, 152], [1455, 150]],
  BI = [[930, 45], [1000, 42], [1040, 52], [1150, 57], [1200, 60], [1250, 68], [1300, 80], [1345, 84], [1400, 94], [1455, 94]],
  WIDE = [[880, 78], [950, 71], [1010, 62], [1040, 58], [1100, 60], [1150, 56], [1200, 52], [1250, 46], [1290, 41], [1340, 42], [1380, 44], [1455, 42]];
export function platedLegs(st, { side = 0, dy = 0 } = {}) {
  const { C, B, form, part } = st, SD = [[900, 1332], [1040, 1328], [1100, 1326], [1200, 1306], [1300, 1301], [1350, 1296], [1455, 1297]],
    P = [mailLegs(st, 0.1, 0.07)];
  for (const s of S2) {
    const n = RL(s), Q = (x) => s * x - 72.4, leg = (f) => form((x, y, z) => f(Q(x), y, z)),
      legArt = (x, y, z) => { const t = clamp(Q(x) / line(WIDE, y), -1, 1), r = line(RIDGE, y); return { f: [C + s * mix(r, line(t > 0 ? OUTER : INNER, y) - 2 * Math.sign(t), abs(t)), y + dy], s: [line(SD, y) + side + z, y + dy], b: [B - s * mix(line(BI, y) + 2, line(BO, y) - 2, (t + 1) / 2), max(y, 960) + dy] }; },
      on = (name, bone, prims, mid, reach, cell, tris, o) => part({ name, prims, mid: [s * (72 + mid[0]), mid[1], mid[2]], reach, cell, tris, skin: typeof bone === 'string' ? only(bone + n) : bone, art: legArt, ...o }),
      ankle = (x, y) => A.two('sn' + n, 'ft' + n, step(1374, 1412, y));
    const thigh = (q, y, z) => { const t = clamp((1100 - y) / 235); return hypot(q + 2.4 * t, z - 6 * t) - mix(50, 78, t ** 0.75) - 7 * max(0, 1 - abs(q) / 16) * step(0, 30, z); },
      cuisse = (q, y, z) => { let b = 1e9; [878, 920, 965, 1012].forEach((y0, i) => { const up = y0 + 0.72 * hypot(q, 0.35 * max(0, 40 - z)), e = max(up - y, y - up - 66, y - 1054, -z - 12), d = thigh(q, y, z) - 8 * step(60, 0, y - up); b = min(b, max(d - 1.8 * step(7, 4.5, y - up), -d - 11, e * 0.7)); }); return b; },
      hinder = (q, y, z) => { const d = thigh(q, y, z) + 1, e = max(868 - y, y - 1036 + 0.09 * abs(q), z + 4); return max(d - 2 * step(-6, -4, y - 1036 + 0.09 * abs(q)), -d - 14, e * 0.8); },
      strap = (dd, y0, h, k, z0) => (q, y, z) => { const d = dd(q, y, z) - 3.4; return max(d, -d - 6, abs(y - y0 - k * q) - h, z - z0); };
    const calf0 = loft([[1110, 0, 50, -58, 44], [1150, 0, 53, -66, 46], [1175, 0, 53, -69, 46], [1200, 0, 50, -67, 45], [1240, 0, 45, -59, 43], [1280, 0, 40, -50, 39], [1310, 0, 38, -45, 38], [1345, 0, 39, -46, 40], [1400, 0, 43, -50, 44]], { soft: 6 }),
      calf = (q, y, z) => calf0(q, y, z) - 5 * max(0, 1 - abs(q) / 11) * step(0, 14, z) - 2.6 * step(-20, -16, z),
      vee = (y0, k) => (q, y, z) => max(y - y0 + k * hypot(q, 0.5 * max(0, 30 - z)), 1112 - y, -z - 16);
    // the knee: four faces that meet in a cross, and a wing of two lobes on the outside
    const cop = (q, y, z) => max(ball(0, 1098, 24, 61, 74, 58)(q, y, z), (abs(q) * 0.42 + z - 83 + 0.42 * abs(y - 1100)) * 0.86), copE = (q, y, z) => { const a = abs(q) + 0.45 * max(0, 22 - z); return max(1041 + 0.42 * a - y, y - 1151 + 0.6 * a, -12 - z); },
      wing = (q, y, z) => { const e = min(hypot(y - 1057, z + 37) - 27, hypot(y - 1105, z + 42) - 27, max(abs(y - 1082) - 21, abs(z + 6) - 32)), d = abs(q - 59 - 0.2 * max(0, -10 - z)) - 2.6; return max(d - 1.8 * step(-6, -3.5, e), e * 0.9); };
    const shoe = (q, y, z) => { const a = capsule([0, 1374, -9], [0, 1414, -9], 41, 42)(q, y, z), b = capsule([0, 1415, -14], [0, 1428, 72], 40, 36)(q, y, z), c = capsule([0, 1429, 72], [0, 1445, 151], 36, 8)(q, y, z), h = capsule([0, 1388, 24], [0, 1436, 146], 8, 3)(q, y, z); return melt(melt(melt(a, b, 16), c, 14), h, 18); },
      foot = (q, y, z) => { const w = (z - 32 - 0.35 * abs(q)) / 21; return max(shoe(q, y, z) + (w > 0 && w < 4 ? 4 * (w - Math.floor(w)) - 1.6 : 0) - 2 * step(1448, 1450, y) * step(60, 30, z), y - 1457); },
      cuff = (q, y, z) => { const e = max(1340 - y, y - line([[-60, 1369], [-34, 1382], [-12, 1399], [44, 1361], [58, 1352]], z) - 0.05 * abs(q)), r = min(shoe(q, y, z), calf0(q, y, z) - 2) - 6 - 4 * max(0, 1 - abs(q) / 12) * step(0, 16, z); return plate(r, e, 6, 2.2, 5); };
    P.push(
      on('cuisse', 'th', [leg(cuisse)], [0, 965, 10], 125, 3, 1300),
      on('hinder', 'th', [leg(hinder), leg(strap(thigh, 1003, 8, 0.03, -2)), leg(strap(thigh, 938, 8, 0.03, -2))], [0, 952, -25], 118, 3.2, 620),
      on('knee mail', (x, y) => A.two('th' + n, 'sn' + n, step(1062, 1112, y)), [leg((q, y, z) => max(hypot(q, z + 3) - 50 - 1.2 * sin(y * 0.6) - 3 * bump(y - 1060, 16) - 3 * bump(y - 1120, 14), 1022 - y, y - 1156))], [0, 1088, 0], 86, 3.6, 260),
      on('greave', ankle, [leg((q, y, z) => max(calf(q, y, z), 1140 + 5 * step(20, 0, abs(q)) - y, y - 1362)), leg(strap(calf, 1197, 8, 0.05, -14)), leg(strap(calf, 1322, 7.5, 0.03, -14))], [0, 1254, -10], 125, 3.1, 1000),
      on('knee lames', 'sn', [leg((q, y, z) => plate(calf(q, y, z) - 4 - 3 * step(1180, 1227, y), vee(1228, 0.86)(q, y, z), 5)), leg((q, y, z) => plate(calf(q, y, z) - 9 - 5 * step(1135, 1185, y), vee(1186, 0.66)(q, y, z), 6))], [0, 1170, 10], 82, 2.7, 820),
      on('cop', 'sn', [leg((q, y, z) => plate(cop(q, y, z), copE(q, y, z), 8, 2.2)), leg(wing), leg(ball(62, 1084, -6, 6, 6, 6))], [0, 1093, 10], 92, 2.6, 1050),
      on('knee strap', 'sn', [leg((q, y, z) => { const d = hypot(q, z + 3) - 54; return max(abs(d) - 3, abs(y - 1085 - 0.04 * q) - 8.5, z + 8); })], [0, 1085, -25], 64, 3, 130),
      on('foot', ankle, [leg(foot)], [0, 1415, 52], 120, 2.9, 950, { art: (x, y, z) => { const v = z < -10 ? y : line([[-10, 1376], [30, 1392], [150, 1450]], z), a = legArt(x, z < -10 ? y : mix(v, y, 0.35), z); return { ...a, s: [1300 + side + z, y + dy] }; } }),
      on('cuff', ankle, [leg(cuff)], [0, 1368, 0], 74, 2.6, 680),
    );
  }
  return P;
}

/* ==================== PLATED ARMS ==================== */
// front, sd and bk: the joint of his elbow in each of the views, and which way the forearm runs from it. top: the upper edge of the guard, by how far it is
// from its middle
const round = [-135, -90, -45, 0, 20, 35, 60, 90, 130, 180, 225],
  TOP = [-28, -40, -30, -28, -50, -42, -25, -13, -14, -20, -28].map((v, i) => [round[i], v]), LOW = [36, 34, 33, 24, 28, 25, 13, 7, 14, 36, 36].map((v, i) => [round[i], v]);
export function platedArms(st, { front, sd, bk, top, back, thumb, more = () => [], cup: cupE = () => 0 }) {
  const { C, B } = st, P = [];
  const at = ([x, y, d, e], l, u) => [x + d * l - e * u, y + e * l + d * u];
  for (const s of S2) {
    const arm = armPart(s), mir = (c, [x, y]) => [s < 0 ? x : 2 * c - x, y],
      fr = (L, u) => mir(C, at(front, L, u)), si = (L, z) => at([sd[0], sd[1], sd[2], sd[3]], L, -z), ba = (L, u) => mir(B, at(bk, L, u));
    const cup = (L, u, z) => {
        let a = (atan2(z, u) * 180) / PI; if (a < -135) a += 360;
        const bk = bump(a + 90, 62) + bump(a - 270, 62), wing = bump(a - 32, 34), R = 48 + bk * (22 - 0.5 * abs(L + 5)) + (1 - bk) * 0.3 * max(0, abs(L) - 12) + wing * 7,
          e = max(line(TOP, a) - cupE(a) - L, L - line(LOW, a)); return plate((hypot(u, z) - R) * 0.9, e, 5, 2.2, 5.5) * 0.92; },
      tubeR = (L) => line([[40, 46], [70, 44], [110, 39], [165, 32], [186, 33]], L), tube = (L, u, z) => max(hypot(u, z) - tubeR(L), 36 - L, L - 188),
      strap = (l) => (L, u, z) => max(abs(hypot(u, z) - tubeR(L) - 1.5) - 3.6, abs(L - l) - 7),
      guard = (L, u, z) => { const zz = max(z - line([[20, 47], [62, 50], [114, 42], [173, 38], [188, 42]], L), line([[20, -47], [68, -50], [118, -38], [173, -35], [188, -40]], L) - z), e = max(line(top, abs(z)) - L, L - 190 + 0.3 * abs(z), zz, 2 - u), d = hypot(u, 0.86 * z) - line([[10, 68], [30, 62], [66, 56], [120, 47], [165, 40], [190, 47]], L) - 4 * max(0, 1 - abs(z) / 13); return plate(d * 0.95, e, 5, 2.2, 6); };
    const under = (l, u) => { const L = clamp(l, 52, 170), t = clamp((u + 43) / 86); return { f: fr(L, mix(-line([[40, 44], [110, 37], [186, 30]], L), -10, t)), bv: 'back', b: ba(L, mix(-line([[40, 42], [110, 36], [186, 28]], L), -6, t)) }; };
    P.push(
      mailArm(st, s, 60), ...hand(s, { back, thumb }),
      arm('vambrace', [tube, strap(96), strap(146)], 112, 88, 3, 460, under),
      arm('guard', [guard], 102, 104, 2.5, 760, (L, u, z) => ({ f: fr(L, u), sv: 'side', s: si(min(L, 189 - 0.3 * abs(z)), z), b: ba(L, u) })),
      arm('couter', [cup], 0, 88, 2.2, 1300, (L, u, z) => ({ f: fr(L, u), s: u > 0 ? si(L, z) : fr(L, u), sv: u > 0 ? 'side' : 'front', b: ba(L, u) })),
      ...more(s, arm, { fr, si, ba }),
    );
  }
  return P;
}

/* ==================== SHOULDERS ==================== */
// X outwards from the joint at 156: dome [x, y, z, half its size each way], its lower edge by bearing, and the guard at his neck
export function shoulder(st, s, { dome: D, rim, guard, guardE, spikes = [], spikeArt, side, lames: LM, wide = 14, face, name = '' }) {
  const { C, B, form, part } = st, n = RL(s), SH = 156, U = (x) => s * x - SH, sh = () => A.two('sh' + n, 'ua' + n, 0.06),
    dome = (u, y, z) => ball(...D)(u, y, z), P = [],
    edge = (u, y, z) => max(y - line(rim, abs(atan2(z - D[2], u - D[0]))), -guard(u, y, z)),
    art = face ?? ((x, y, z) => ({ f: [C + x, y], s: [side + z, y], b: [B - x, y] })),
    a = (nm, f, mid, reach, cell, tris, o) => part({ name: name + nm, prims: f.map((g) => form((x, y, z) => g(U(x), y, z))), mid: [s * (SH + mid[0]), mid[1], mid[2]], reach, cell, tris, skin: sh, art, ...o });
  P.push(
    a('dome', [(u, y, z) => { const e = edge(u, y, z), d = dome(u, y, z) - 6 * step(-16, 0, e); return max(d - 2.4 * step(-wide, -wide + 3, e), -d - 5.5, e * 0.75); }], [D[0] + 4, D[1] - 42, D[2]], 122, 2.9, 1400),
    // the guard: its broad edge faces forwards, the rest is as it is from the side
    ...[1, -1].map((f) => a('guard', [(u, y, z) => { const e = guardE(y, z), g = guard(u, y, z) * 0.85; return max(abs(g) - 3 - 1.8 * step(-9, -6, e), e, f * (30 - z)); }], [-46, 366, D[2]], 116, 2.7, f > 0 ? 300 : 460, { art: (x, y, z) => ({ f: [C + x, y], b: [B - x, y], ...(f < 0 ? { s: [side + (z - D[2]) * 0.9, y] } : {}) }) })),
  );
  if (spikes.length) P.push(a('spikes', spikes, [40, 385, D[2]], 140, 2.7, 160 * spikes.length, spikeArt && { art: spikeArt }));
  if (LM) P.push(...LM(s));
  return P;
}
// lames down the outside of the upper arm, and the strap that holds them. up: his upper arm in the painting, [x, y, dx, dy] from the joint; ends: where each lame stops
export function armLames(st, { up: [ux, uy, c, d], side, ends, art, strap = 116, tris = 1500 }) {
  const { C, B, part } = st;
  return (s) => {
    const n = RL(s), F = A.armF(s),
      local = (x, y, z) => [-y / K, (s * x) / K, z / K],
      armArt = (a, b, e) => { const [u, v, z] = inFrame(F, s, a, b, e).map((q) => q / K), l = -v, fx = ux + c * l + d * u, y = uy + d * l - c * u; return art ? art(s, l, u, z, fx, y) : { f: [C + s * fx, y], s: [side + z, uy + d * l], b: [B - s * fx, y] }; },
      arm = (name, f, l, reach, cell, tris) => ({ ...part({ name, mid: [0, 0], reach, cell, tris, skin: () => 0, prims: place(F, [sculptField((x, y, z) => f(...local(x, y, z)) * K)]) }), center: A.mid(s, l * K), art: armArt, skin: (x, y, z) => A.two('sh' + n, 'ua' + n, step(0.05, 0.2, A.along(s)(x, y, z))) });
    return [
      arm('lames', (l, u, z) => { let best = 1e9; for (let i = 0; i < ends.length; i++) { const l1 = ends[i] - 5 * abs(sin(z * 0.045)) + 4, l0 = l1 - 40, r = hypot(u, z), t = clamp((l - l0) / 38), R = 54 - i * 1.5 + 7 * t ** 2, e = max(l0 - l, l - l1, -8 - u); best = min(best, max(r - R - 2 * step(-6, -3.8, l - l1), R - 5 - r, e)); } return best * 0.9; }, 85, 82, 2.4, tris),
      arm('strap', (l, u, z) => max(abs(l - strap) - 9, abs(hypot(u, z) - 48) - 4, u - 16), strap, 58, 3, 150),
    ];
  };
}

/* ==================== THORNS, TRUNK, BELT AND TASSETS ==================== */
// spikes, each from its root to its tip: [[root], [tip], how thick]. art(t, u): where the painted one lies, t from its tip (0) to its root (1), u across it
export function thorns(st, name, skin, art, list, tris = 90 * list.length) {
  const mid = [0, 1, 2].map((k) => (min(...list.flatMap(([a, b]) => [a[k], b[k]])) + max(...list.flatMap(([a, b]) => [a[k], b[k]]))) / 2), reach = max(...list.flatMap(([a, b]) => [a, b]).map((p) => max(...p.map((v, k) => abs(v - mid[k]))))) + 10;
  const on = ([a, b], p) => { const d = b.map((v, k) => v - a[k]), l = hypot(...d), t = clamp(p.reduce((q, v, k) => q + (v - a[k]) * d[k], 0) / l / l); return [hypot(...p.map((v, k) => v - a[k] - d[k] * t)), t]; };
  return st.part({ name, mid, reach, cell: 2, tris, skin, prims: [st.form(any(...list.map(([a, b, r]) => capsule(a, b, r, 0.5))))], art: (x, y, z, n) => { const [, t] = list.map((q) => on(q, [x, y, z])).sort((a, b) => a[0] - b[0])[0]; return art(1 - t, clamp(0.75 * n[0] + 0.5 * n[2], -0.85, 0.85)); } });
}
// mail, wherever the plate d (where e is negative) leaves a gap
export const trunkMail = (st, d, e, low = 725) => ({ ...st.part({ name: 'mail', mid: [0, 538], reach: 430, cell: 6, tris: 620, skin: () => 0, prims: [...A.inTorso([...A.trunk(A.MAIL), cap([0, 0.52, -0.012], [0, 0.74, 0.004], 0.108, 0.09, { ...A.MAIL, k: 0.02 })]), ...S2.flatMap((s) => place(A.armF(s), A.upperArm(A.MAIL, 1.12)))] }), art: st.rings, skin: A.skinned, ao: 0.75, keep: ([a, b, c]) => { const x = a / K, y = st.py(b), z = c / K; return max(d(x, y, z), e(x, y, z)) > -4 && y < low; } });
// the belt, its buckle, the end of it hanging down in front, and the plate under it. front and back: how low that comes
export function belt(st, body, { y: Y, half, buckle: X, strap: [sx, low], art, front, back, cloth = 0 }) {
  const { C, form, part } = st, beltY = (x, z) => (z > 0 ? line(Y, x) : Y[0][1]), hips = (x, y, z) => body(x, min(y, 745), z), m = line(Y, X), skin = (x, y, z, a, b) => A.spine(a, b),
    on = (name, prims, mid, reach, cell, tris, o) => part({ name, prims: prims.map((f) => form(f)), mid, reach, cell, tris, skin, art, ...o });
  return [
    on('belt', [(x, y, z) => { const d = hips(x, y, z) - 9; return max(d, -d - 7, abs(y - beltY(x, z)) - half); }, (x, y, z) => { const d = hips(x, y, z) - 14; return max(d, -d - 9, abs(x - sx) - 14, abs(y - m) - half - 9); }], [0, m - 10], 165, 3, 620),
    on('buckle', [(x, y, z) => { const e = max(abs(x - X) - 20, abs(y - m) - half - 7), d = hips(x, y, z) - 17; return max(d, -d - 8, e, -e - 8); }, (x, y, z) => { const d = hips(x, y, z) - 17; return max(d, -d - 5, abs(x - X - 5) - 14, abs(y - m) - 3); }], [X, m, 104], 42, 2, 240),
    on('fauld', [(x, y, z) => { const e = max(m - 20 - y, y - line(z > 0 ? front : back, abs(x))), d = hips(x, y, z) - 3 + 5 * step(80, 115, abs(x)) - 3 * max(0, 1 - abs(x) / 8) * step(0, 10, abs(z)); return plate(d, e, 6, 2.2, 6); }], [0, 725], 165, 3.1, 760),
    on('strap', [(x, y, z) => { const zz = line([[m, 118], [760, 137], [low, 152]], y); return max(abs(x - sx - 1.5 * step(low - 30, low, y)) - 13 + 0.9 * max(0, y - low + 14), abs(z - zz) - 3.5 - (y > low - 40 ? 1.5 : 0), m - y, y - low); }], [sx, (m + low) / 2, 135], 112, 3, 160, { skin: (x, y, z, a, b) => hang('front')(b), art: (x, y) => ({ f: [C + x, y] }) }),
  ];
}
// lames over his hips, from the front of the thigh round to the back of it. out and inn: where their outer and inner edges were painted
// edge: the lower edge of the last one, by how far round it is from the middle (0) to its end (1)
export function tassets(st, { lows, tops, out: OUT, inn: INN, drop = 48, tris = 1900, flare = 7, edge, straps = true }) {
  const { C, form, part } = st, SQ = 0.74, n = lows.length, end = lows[n - 1], HALF = [[690, 1.07], [760, 1.0], [800, 0.97], [850, 0.91], [905, 0.86]];
  return S2.map((s) => part({ name: 'tassets', mid: [s * 130, (690 + end) / 2], reach: 155, cell: 3.1, tris, skin: (x, y, z, a, b) => hang('sk' + RL(s))(b),
    prims: [form((x, y, z) => {
      const a = abs(atan2(z / SQ, s * x)), h = line(HALF, y), k = a / h, r = hypot(x, z / SQ); let b = 1e9;
      for (let i = 0; i < n; i++) { const y0 = i < n - 1 ? lows[i] + 9 * k : edge ? edge(k) : end - drop * k ** 1.1, y1 = tops[i], t = clamp((y - y1) / (y0 - y1)), R = line(OUT, y) - 4 + flare * t, e = max(y1 - y, y - y0, (k - 1) * h * 150); b = min(b, max(r - R - 2 * step(-7.5, -4.5, e), R - 10 - r, e) * 0.72); }
      return !straps ? b : min(b, max(r - line(OUT, y) - 5, line(OUT, y) - 6 - r, abs(k - 0.8) * 150 - 13, y - 743, 692 - y) * 0.72);
    })],
    art: (x, y, z) => { const k = min(1, abs(atan2(z / SQ, s * x)) / line(HALF, y)); return { f: [C + s * mix(line(OUT, y) - 5, line(INN, y) + 2, k ** 1.15), y] }; } }));
}

/* ==================== TO THE GAME ==================== */
// pieces: { helm1: { main: [parts], glow: [meshes] } }
// soft: { name of a part: how little of it shines }, for cloth and leather; steel is for whatever is not named
export function fit(url, name, make, { extra, soft = {}, steel = 0.35 } = {}) {
  for (const g of Object.values(make)) for (const q of g.main) if (q.art) { const art = q.art; q.art = (...p) => { const a = art(...p); return a && { matte: soft[q.name] ?? steel, ...a }; }; }
  const low = (L, tris) => { const Q = L.filter((q) => q.prims); return { cell: 0.018, tris, span: 1.25, center: [0, 1.1, 0], slack: 0.05, prims: Q.flatMap((q) => q.prims), skin: (x, y, z) => { let d = 9, s; for (const q of Q) { const e = abs(eval1(q.prims, x, y, z)); if (e < d) [d, s] = [e, q.skin]; } return s(x, y, z); } }; },
    LOW = { helm: 170, chest: 480, gloves: 170, boots: 260 }, only1 = process.argv[2], rough = +process.env.ROUGH || 1, pieces = {}, t = Date.now();
  for (const [k, { main, glow }] of Object.entries(make)) if (!only1 || only1.split(',').includes(k)) pieces[k] = { main: main.map((q) => (q.cell ? { ...q, cell: q.cell * rough } : q)), low: [low(main, LOW[k.slice(0, -1)])], ...(glow && { glow }) };
  return forge(url, pieces, async () => {
    const out = only1 ? (await import(`../js/mesh/${name}.js`)).default : {}, tone = (a) => [0.2, 0.2, 0.2 * (1 - (a?.matte ?? 0))];
    for (const [k, g] of Object.entries(pieces)) {
      out[k] = {};
      for (const [j, L] of Object.entries(g)) { const [o, M] = finish(name, L, true, tone); out[k][j] = o; console.log(`${k}.${j}: ${M.p.length / 3} vertices, ${M.i.length / 3} triangles`); }
    }
    extra?.(out);
    save(name, out, t);
  });
}
