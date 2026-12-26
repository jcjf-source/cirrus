// The Condemned: helm, chest and boots, after concept-art/hero/turnaround_set_condemned.jpg. The armour he was to be executed in, and the chains
// he broke out of. Written in the painting's own pixels: X from the middle of him, y down the page, Z towards the viewer; q is X counted
// outwards, or outwards from the middle of a leg. It fits the bones of js/herorig.js, so it goes with whatever else he owns. His cape and
// the skirts under the tassets are cloth (js/cloth.js), and bare mail is what the other suits have. Run tools/gear.py condemned first.
import { forge, finish, sculptField, links, save, Raw, loft, outline, capsule, ball, line, clamp, step, bump, mix, max, min, abs, hypot, sin, cos, atan2, PI } from './gear.mjs';
import { eval1, ell, cap, place, pack } from './sculpt.mjs';
import * as A from './armour.mjs';

const K = 0.001631, py = (y) => 1462.5 - (y + 0.049) / K, my = (p) => (1462.5 - p) * K - 0.049, S2 = [-1, 1], RL = A.R_L;
const form = (f, o) => sculptField((x, y, z) => f(x / K, py(y), z / K) * K, o),
  // mid: [X, y, Z]; reach and cell in pixels too. art and skin are asked in pixels
  part = ({ mid: [x, y, z = 0], reach, cell = 3, art, skin, ...o }) => ({
    cell: cell * K, span: (reach + 5 * cell) * K, center: [x * K, my(y), z * K], slack: 4 * cell * K, tris: 400, ...o,
    art: art && ((a, b, c, n) => art(a / K, py(b), c / K, n)), skin: (a, b, c) => skin(a / K, py(b), c / K, a, b, c),
  });
const all = (...f) => (x, y, z) => max(...f.map((g) => g(x, y, z))), any = (...f) => (x, y, z) => min(...f.map((g) => g(x, y, z)));
// a sheet th thick under the surface d, where e is negative, with a border rim higher and wide broad
const sheet = (d, e, th = 5, rim = 2, wide = 7) => (x, y, z) => { const E = e(x, y, z), D = d(x, y, z) - rim * step(-wide - 1.5, -wide + 1, E); return max(D, -d(x, y, z) - th, E * 0.8); };
const only = (b) => () => ({ [A.only(b)() && Object.keys(A.only(b)())[0]]: 1 });
// iron of the chains: lit from above
const iron = (x, y, z, n) => ({ view: 'chain', f: [8, 4 + 54 * clamp(0.45 + 0.45 * n[1] + 0.25 * n[2]) ** 1.3] });
const reskin = (m, skin) => { m.j = []; m.w = []; for (let i = 0; i < m.p.length; i += 3) { const t = Object.entries(skin(m.p[i] / K, py(m.p[i + 1]), m.p[i + 2] / K, m.p[i], m.p[i + 1], m.p[i + 2])).sort((a, b) => b[1] - a[1]).slice(0, 4), s = t.reduce((a, b) => a + b[1], 0); for (let k = 0; k < 4; k++) { m.j.push(t[k] ? +t[k][0] : 0); m.w.push(t[k] ? t[k][1] / s : 0); } } return m; };
// chains run through points [X, y, Z], a link every pitch
const run = (P, closed) => {
  const Q = closed ? [...P, P[0]] : P, L = [0];
  for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + hypot(...Q[i].map((v, k) => v - Q[i - 1][k])));
  return [L.at(-1), (t) => { const s = clamp(t) * L.at(-1); let i = 1; while (i < Q.length - 1 && L[i] < s) i++; const u = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), [x, y, z] = Q[i].map((v, k) => mix(Q[i - 1][k], v, u)); return [x * K, my(y), z * K]; }];
};
const chain = (name, lines, skin, { pitch = 13.6, thick = 0.205, around = 8, wide = 0.55, sides = 4 } = {}) => {
  const m = new Raw(false);
  for (const [P, closed] of lines) { const [l, f] = run(P, closed), n = closed ? 2 * Math.round(l / pitch / 2) : Math.round(l / pitch); links(m, f, n, (l / n) * K * 1.09, wide, thick, around, sides); }
  return { name, raw: reskin(m.mesh, skin), art: iron };
};
const smooth = (P, n = 6) => { const O = []; for (let i = 0; i < P.length - 1; i++) { const [a, b, c, d] = [P[max(0, i - 1)], P[i], P[i + 1], P[min(P.length - 1, i + 2)]]; for (let j = 0; j < n; j++) { const t = j / n; O.push(b.map((v, k) => 0.5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t ** 3))); } } O.push(P.at(-1)); return O; };

/* ==================== HELM ==================== */
function helm() {
  const skin = only('head'), above = [[0, 134], [14, 153], [30, 158], [45, 166], [56, 180], [64, 200]], art = (x, y, z) => { const v = y < 200 && abs(x) < 64 ? max(y, line(above, abs(x))) : y; return { f: [544 + x, v], s: [1266 + z, max(y, z < 60 && abs(x) < 64 ? line([[-80, 215], [-70, 185], [-50, 165], [-20, 152], [10, 148], [40, 158], [60, 170]], z) : 0)], b: [1920 - x, v] }; },
    on = (name, prims, mid, reach, cell, tris, o) => part({ name, prims, mid, reach, cell, tris, skin, art, ...o });
  const dome = loft([[143, 0, 5, -6, 14], [148, 0, 27, -30, 26], [156, 0, 41, -47, 39], [170, 0, 54, -62, 53], [185, 0, 62, -72, 62], [205, 0, 68, -80, 70], [230, 0, 70, -84, 74], [255, 0, 69, -83, 74], [275, 0, 67, -79, 74], [290, 0, 67, -79, 74], [340, 0, 67, -79, 74]], { soft: 4 }),
    skull = (x, y, z) => dome(x, y, z) - 3.5 * bump(x, 5) * step(262, 240, y) - 1.6 * (bump(abs(x) - 0.52 * hypot(x, 50), 3.5)) * step(262, 235, y) * step(140, 165, y) - (z < 0 ? 12 * step(276, 306, y) ** 1.4 * step(-14, -34, z) : 0),
    under = (x, y, z) => y - line([[-97, 298], [-40, 305], [-26, 300], [-20, 288], [-14, 286], [20, 308], [60, 316]], z),
    face = (x, y, z) => min(z - 30, y - 226);
  const plan = [[0, 101], [23, 86], [39, 72], [54, 54], [69, 28], [76, -2], [77, -40]],
    kq = (y) => mix(1, 0.87, step(250, 325, y)), lean = (y) => (y < 250 ? (y - 250) * 0.3 : -max(0, y - 280) * 0.2),
    arch = (x, y, z) => { const q = abs(x) / kq(y), w = z - lean(y); let d = 1e9; for (let i = 1; i < plan.length; i++) { const [ax, az] = plan[i - 1], [bx, bz] = plan[i], ex = bx - ax, ez = bz - az, t = clamp(((q - ax) * ex + (w - az) * ez) / (ex * ex + ez * ez)); d = min(d, hypot(q - ax - ex * t, w - az - ez * t)); } return (q > 77 || w > line(plan, q) ? d : -d) * 0.95; },
    at = (q, y, up = 0) => [q, y, line(plan, abs(q) / kq(y)) + lean(y) + up];
  const top = [[0, 172], [6, 180], [14, 188], [30, 198], [50, 205], [64, 211], [77, 219]], low = [[0, 249], [18, 240], [40, 231], [60, 236], [70, 246], [77, 258]],
    pivot = (y, z) => min(-8 - z, hypot(z + 8, y - 238) - 20),
    brow = (x, y, z) => { const q = abs(x); return max(line(top, q) - y, y - line(low, q), pivot(y, z)); };
  const pane = outline([[-20, 332], [0, 343], [20, 332], [47, 313], [56, 300], [60, 282], [62, 263], [84, 254], [84, 314], [66, 314], [47, 329], [20, 351], [0, 364], [-20, 351]], -300, 300, { round: 1 }), lowB = [[0, 364], [20, 351], [47, 329], [66, 314], [78, 314]],
    frame = (x, y, z) => { const q = abs(x); return max(pane(q, y, 0), line([[250, -12], [262, 4], [280, 19], [300, 25], [314, 27]], y) - z); };
  const bars = [[54, 48], [39, 34], [23, 20]].flatMap(([a, b]) => S2.map((s) => { const Q = [228, 262, 296, line(lowB, b) - 9].map((y, i) => at(s * mix(a, b, i / 3), y)); return form(any(...Q.slice(1).map((p, i) => capsule(Q[i], p, 4.1)))); })),
    band = [-75, -60, -44, -22, 0, 22, 44, 60, 75].map((q) => at(q, line([[0, 281], [22, 276], [44, 268], [75, 256]], abs(q)), -1.5));
  // the horns
  const horn = [[52, 193, -8, 23], [84, 188, -9, 22.5], [112, 174, -8, 20], [130, 150, -4, 17], [131, 125, 2, 13], [118, 106, 10, 9], [98, 95, 18, 5], [72, 88, 25, 0.6]],
    H = smooth(horn, 3), hornD = any(...H.slice(1).map((b, i) => { const a = H[i]; return capsule(a.slice(0, 3), b.slice(0, 3), a[3], b[3]); }));
  const wound = S2.flatMap((s) => [70, 78.5, 87].map((x, i) => [Array.from({ length: 24 }, (_, j) => { const a = (j / 24) * 2 * PI + i, r = 25.5; return [s * (x + 0.12 * r * cos(a)), 190 - (x - 52) * 0.12 + r * cos(a) + (i - 1) * 0.6, -9 + r * sin(a)]; }), true]));
  return [
    on('dark', [form(ball(0, 262, 8, 60, 78, 60), { color: 0x000000 })], [0, 262, 8], 84, 7, 90, { art: undefined }),
    on('skull', [form((x, y, z) => max(skull(x, y, z), -skull(x, y, z) - 5, under(x, y, z) * 0.8, face(x, y, z), 144 - y)), form(capsule([0, 154, 4], [0, 128, 4], 11, 0.8), { k: 0.006 })], [0, 222, -8], 112, 2.7, 1500),
    on('visor', [form((x, y, z) => { const e = brow(x, y, z), d = arch(x, y, z) - 2.5; return max(d - 2 * step(-8, -4, e) - 2.5 * bump(x, 4), -d - 5, e * 0.7); }), form((x, y, z) => { const e = frame(x, y, z), d = arch(x, y, z) - 1.5; return max(d - 1.5 * step(-6, -3, e), -d - 5, e * 0.7); }), form(all((x, y, z) => abs(x) - 7.5 + 0.25 * max(0, z - at(0, y)[2]), (x, y, z) => abs(z - at(0, y)[2]) - 4, (x, y) => 242 - y, (x, y) => y - 352))], [0, 266, 30], 120, 2.3, 2300),
    on('bars', bars, [0, 285, 60], 90, 2.2, 700),
    on('band', [form(any(...band.slice(1).map((p, i) => { const f = capsule(band[i], p, 4.6); return f; })))], [0, 268, 50], 95, 2.3, 260),
    ...S2.map((s) => on('horn', [form((x, y, z) => hornD(s * x, y, z)), form(capsule([s * 48, 193, -8], [s * 61, 191, -8], 26), {})], [s * 92, 145, 0], 85, 2.8, 620)),
    chain('horn chains', wound, skin, { pitch: 9.4, around: 6, sides: 3, thick: 0.22 }),
  ];
}

/* ==================== CHEST ==================== */
const trunk = [[340, 0, 80, -52, 56], [370, 0, 105, -68, 78], [400, 0, 125, -80, 94], [440, 0, 141, -87, 103], [480, 0, 147, -88, 107], [520, 0, 147, -85, 107], [560, 0, 142, -79, 104], [600, 0, 134, -72, 98], [640, 0, 129, -66, 93], [690, 0, 134, -72, 99], [745, 0, 150, -88, 114]],
  body = loft(trunk, { soft: 9 }),
  breast = (x, y, z) => body(x, y, z) - 5 * max(0, 1 - abs(x) / 15) * step(0, 20, z) * step(660, 640, y),
  hole = (x, y, z) => (1 - hypot((z + 20) / (z > -20 ? 95 : 48), (y - 465) / 83)) * 60,
  breastE = (x, y, z) => max(348 - y, y - 660, abs(x) > 96 ? hole(x, y, z) : -30);
// the upper body, wrapped: what faces sideways takes the picture from a little further in, so nothing is smeared
const wrapX = (x, z, hx = 142) => { const a = min(PI / 2, abs(atan2(x / hx, max(z, 0) / 104))); return Math.sign(x) * hx * mix(sin(a), a / (PI / 2), 0.55) * min(1, hypot(x / hx, z / 104)); };
// Behind, under the cape, nobody painted him: it is the dark iron of his belly again
const torsoArt = (x, y, z) => { const edge = Math.sign(x) * min(abs(x), line([[440, 106], [470, 112], [500, 119], [545, 137], [600, 146], [700, 160]], y)); return { f: [544 + (z > 0 ? mix(edge, wrapX(x, z), step(545, 580, y)) : edge), y], ...(y < 425 ? { b: [1920 - x, max(y, 314)] } : { bv: 'front', b: [544 + 0.6 * x, 612 + 20 * sin(y * 0.03)] }) }; };
const spine = (x, y, z, a, b) => A.spine(a, b);
// a shoulder: u outwards from the joint
const domeD = (u, y, z) => ball(-4, 452, 0, 96, 118, 84)(u, y, z + 6),
  rimY = [[0, 452], [0.6, 458], [1.1, 468], [1.45, 482], [1.62, 484], [2, 472], [2.5, 440], [2.9, 415], [3.2, 412]],
  guardU = (u, y, z) => u - line([[300, -29], [350, -33], [395, -41], [420, -53]], y) + 0.0026 * (z + 6) ** 2,
  domeE = (u, y, z) => max(y - line(rimY, abs(atan2(z + 6, u + 4))), -guardU(u, y, z));
const shoulderArt = (s) => (x, y, z) => ({ f: [544 + x, y], s: [1219 + z, y], b: [1920 - x, y] });
function chest() {
  const on = (name, prims, mid, reach, cell, tris, o) => part({ name, prims, mid, reach, cell, tris, skin: spine, art: torsoArt, ...o }), MAIL = A.MAIL;
  const collarR = [[304, 70], [322, 71], [335, 74], [350, 86], [370, 108], [395, 130], [440, 152]],
    neckD = (x, y, z) => (hypot(x, (z + 4) * 1.02) - line(collarR, y)) * 0.7,
    lowF = [[0, 439], [34, 420], [74, 406], [97, 387], [104, 362]], topF = [[0, 387], [30, 381], [66, 371], [82, 356], [104, 350]],
    collarE = (x, y, z) => (z > 0 ? max(y - line(topF, abs(x)) - 4, 304 - y) : max(y - 372 - 0.1 * abs(x), 304 - y)),
    plateD = (x, y, z) => min(body(x, y, z) - 8, 60) , plateE = (x, y, z) => max(y - line(lowF, abs(x)), line(topF, abs(x)) - y, -z), backE = (x, y, z) => max(y - line([[0, 401], [105, 376], [140, 376]], abs(x)), 352 - y, z);
  const P = [
    // mail, wherever plate leaves a gap
    { ...on('mail', [...A.inTorso([...A.trunk(MAIL), cap([0, 0.52, -0.012], [0, 0.74, 0.004], 0.088, 0.086, { ...MAIL, k: 0.02 })]), ...S2.flatMap((s) => place(A.armF(s), A.upperArm(MAIL, 1.12)))], [0, 538], 430, 6, 620, { art: undefined }), skin: A.skinned, ao: 0.75, keep: ([a, b, c]) => { const x = a / K, y = py(b), z = c / K; return max(breast(x, y, z), breastE(x, y, z)) > -4 && y < 725; } },
    on('breast', [form(sheet(breast, breastE, 7, 2.5, 6))], [0, 500], 215, 3.6, 2100),
    on('collar', [form((x, y, z) => { const e = collarE(x, y, z); return max(sheet(neckD, () => e, 5, 1.8, 5)(x, y, z), -100); })], [0, 345], 125, 3, 900, { skin: only('torso') }),
    on('gorget', [form((x, y, z) => { const e = min(plateE(x, y, z), backE(x, y, z)); return max(plateD(x, y, z) - 2 * step(-8, -5, e) - 4 * max(0, 1 - abs(x) / 9), -body(x, y, z) - 2, e * 0.8); })], [0, 390], 150, 3, 1000, { skin: only('torso') }),
  ];
  // the belt, its buckle, and the end of it, looped under and hanging
  const beltY = (x, z) => (z > 0 ? line([[-130, 653], [-40, 672], [0, 677], [50, 676], [130, 652]], x) : 652), hips = (x, y, z) => body(x, min(y, 745), z),
    tongue = outline([[4, 662], [70, 688], [80, 700], [66, 706], [40, 702], [0, 692]], 60, 140, { round: 2 });
  P.push(
    on('belt', [form((x, y, z) => { const d = hips(x, y, z) - 9; return max(d, -d - 7, abs(y - beltY(x, z)) - 17); }), form((x, y, z) => { const d = hips(x, y, z) - 12; return max(d, -d - 5, tongue(x, y, z)); }), form((x, y, z) => { const d = hips(x, y, z) - 14.5; return max(d, -d - 9, abs(x - 46) - 14, abs(y - 678) - 26); })], [0, 670], 160, 3, 760),
    on('buckle', [form((x, y, z) => { const e = max(abs(x + 16) - 20, abs(y - 677) - 24), d = hips(x, y, z) - 18; return max(d, -d - 8, e, -e - 8); }), form((x, y, z) => { const d = hips(x, y, z) - 18; return max(d, -d - 5, abs(x + 10) - 14, abs(y - 678) - 3); })], [-16, 677, 100], 42, 2, 260),
    on('fauld', [form((x, y, z) => { const e = max(670 - y, y - (z > 0 ? line([[0, 743], [70, 705], [130, 690]], abs(x)) : 712)); const d = hips(x, y, z) - 3 + 5 * step(70, 100, abs(x)) - 3 * max(0, 1 - abs(x) / 8) * step(0, 10, z); return max(d - 2 * step(-8, -5, e), -d - 6, e * 0.8); })], [0, 705], 165, 3.2, 620),
    on('strap', [form((x, y, z) => { const zz = line([[690, 116], [760, 136], [890, 152]], y); return max(abs(x - 47 - 1.5 * step(860, 890, y)) - 14 + 0.9 * max(0, y - 878), abs(z - zz) - 3.5 - (y > 852 ? 1.5 : 0), 690 - y, y - 893); })], [47, 790, 135], 112, 3, 160, { skin: (x, y, z, a, b) => hang('front')(b), art: (x, y) => ({ view: 'strap', f: [544 + x, y] }) }),
  );
  for (const s of S2) {
    const n = RL(s), U = (x) => s * x - 156, dome = (x, y, z) => domeD(U(x), y, z), dE = (x, y, z) => domeE(U(x), y, z), sh = () => A.two('sh' + n, 'ua' + n, 0.06), art = shoulderArt(s), a = (name, prims, mid, reach, cell, tris, o) => on(name, prims, mid, reach, cell, tris, { skin: sh, art, ...o });
    const spike = ([du, dy, dz], l, r) => { const e = 1 / hypot(du / 96, dy / 118, dz / 84), h = hypot(du, dy, dz), p = (k) => [s * (156 - 4 + (du * (e * h + k)) / h), 452 + (dy * (e * h + k)) / h, -6 + (dz * (e * h + k)) / h]; return form(any(capsule(p(-3), p(l), r, 0.7), capsule(p(-2), p(2), r + 2.5, r + 1))); };
    P.push(
      a('dome', [form((x, y, z) => { const e = dE(x, y, z), d = dome(x, y, z) - 5 * step(-14, 0, e); return max(d - 2.2 * step(-13, -10, e), -d - 5.5, e * 0.75); })], [s * 160, 410, -6], 118, 3, 1250),
      // the guard at his neck: its broad gold edge faces forwards, the rest is as it is from the side
      ...[1, -1].map((f) => a('guard', [form((x, y, z) => { const e = max((hypot((z + 6) / 93, (y - 417) / 111) - 1) * 88, y - 424), g = guardU(U(x), y, z) * 0.85; return max(abs(g) - 3 - 1.6 * step(-8, -5, e), e, f * (30 - z)); })], [s * 112, 365, -6], 112, 2.8, f > 0 ? 260 : 420, { art: (x, y, z) => ({ f: [544 + x, max(y, 312)], b: [1920 - x, max(y, 312)], ...(f < 0 && { s: [1213 + (z + 6) * 0.86, y + 4] }) }) })),
      a('spikes', [spike([0.42, -0.98, 0], 42, 11), spike([0.92, -0.5, 0], 42, 11), spike([0.42, -0.42, 0.72], 40, 11), spike([0.42, -0.42, -0.72], 40, 11), spike([-0.1, -0.35, 0.8], 13, 9)], [s * 180, 390, -6], 130, 3, 420),
    );
    // three lames down the outside of the arm, and the strap that holds them
    const F = A.armF(s), c = -0.282, d = 0.959,
      local = (x, y, z) => [-y / K, (s * x) / K, z / K], // how far down the arm, how far out, how far forward
      armArt = (a, b, e) => { const p = [a, b, e].map((v, i) => v - F.o[i]), l = -(p[0] * F.y[0] + p[1] * F.y[1] + p[2] * F.y[2]) / K, u = (s * (p[0] * F.x[0] + p[1] * F.x[1] + p[2] * F.x[2])) / K, z = (p[0] * F.z[0] + p[1] * F.z[1] + p[2] * F.z[2]) / K, fx = 156 - c * l + d * u, y = 427 + d * l + c * u; return { f: [544 + s * fx, y], s: [1214 + z, 427 + d * l], b: [1920 - s * fx, y] }; };
    const arm = (name, f, l, reach, cell, tris) => ({ ...part({ name, mid: [0, 0], reach, cell, tris, skin: () => 0, prims: place(F, [sculptField((x, y, z) => f(...local(x, y, z)) * K)]) }), center: A.mid(s, l * K), art: armArt, skin: (x, y, z) => A.two('sh' + n, 'ua' + n, step(0.05, 0.2, A.along(s)(x, y, z))) });
    P.push(
      arm('lames', (l, u, z) => { let best = 1e9; for (let i = 0; i < 3; i++) { const l1 = [66, 99, 131][i] - 4 * abs(sin(z * 0.045)) + 4, l0 = l1 - 38, r = hypot(u, z), t = clamp((l - l0) / 38), R = 54 - i * 1.5 + 6 * t ** 2, e = max(l0 - l, l - l1, -8 - u); best = min(best, max(r - R - 1.8 * step(-5.5, -3.5, l - l1), R - 5 - r, e)); } return best * 0.9; }, 85, 78, 2.4, 1500),
      arm('strap', (l, u, z) => max(abs(l - 116) - 9, abs(hypot(u, z) - 48) - 4, u - 16), 116, 58, 3, 150),
    );
    // the tassets: four lames a side, from the front of the thigh round to the back of it
    const SQ = 0.74, HALF = [[690, 1.07], [760, 1.0], [800, 0.97], [850, 0.91], [905, 0.86]], OUT = [[690, 151], [745, 163], [795, 173], [848, 183], [905, 194]], INN = [[690, 74], [760, 89], [797, 97], [845, 112], [905, 122]],
      lames = (x, y, z) => { const a = abs(atan2(z / SQ, s * x)), k = a / line(HALF, y), r = hypot(x, z / SQ); let b = 1e9; for (let i = 0; i < 4; i++) { const y0 = i < 3 ? [750, 796, 847][i] + 9 * k : 909 - 48 * k ** 1.1, y1 = [686, 738, 786, 836][i], t = clamp((y - y1) / (y0 - y1)), R = line(OUT, y) - 4 + 7 * t, e = max(y1 - y, y - y0, (k - 1) * line(HALF, y) * 150); b = min(b, max(r - R - 2 * step(-7.5, -4.5, e), R - 5 - r, e) * 0.72); }
        // the strap that buckles it on
        const st = max(abs(k - 0.8) * 150 - 13, y - 743, 692 - y); return min(b, max(r - line(OUT, y) - 5, line(OUT, y) - 6 - r, st) * 0.72); };
    P.push(on('tassets', [form(lames)], [s * 130, 800], 150, 3.2, 1900, { skin: (x, y, z, a, b) => hang('sk' + n)(b), art: (x, y, z) => { const k = min(1, abs(atan2(z / SQ, s * x)) / line(HALF, y)); return { f: [544 + s * mix(line(OUT, y) - 8, line(INN, y) + 2, k ** 1.15), y] }; } }));
  }
  P.push(apron());
  // the padlock and its chains
  const front = [...P.slice(1, 4), ...P.filter((q) => q.name === 'dome' || q.name === 'guard')].map((q) => q.prims[0].dist),
    lie = (x, y, up = 5) => { for (let z = 150; z > -60; z -= 1) if (min(...front.map((f) => f(x * K, my(y), z * K))) < 0) return [x, y, z + up]; return [x, y, -10]; };
  const onto = (x, y, z) => { const t = step(96, 138, x), u = step(-96, -120, x) * step(470, 440, y); return { [Object.keys(A.only('torso')())[0]]: 1 - t * step(470, 445, y) - u, [Object.keys(A.only('shL')())[0]]: t * step(470, 445, y), [Object.keys(A.only('shR')())[0]]: u }; };
  const laid = (Q) => { const F = smooth(Q).map(([x, y]) => lie(x, y)); return F.map((p, i) => (i && i < F.length - 1 ? [p[0], p[1], max(p[2], (F[i - 1][2] + F[i + 1][2]) / 2)] : p)); };
  const round = (s) => [[s * 145, 603, 26], [s * 146, 606, 0], [s * 136, 606, -34]];
  P.push(
    chain('chains', [
      [laid([[-100, 424], [-82, 440], [-64, 461], [-39, 482], [-16, 494]])], [laid([[16, 494], [46, 481], [71, 462], [96, 440], [128, 405], [156, 378], [186, 354], [205, 344]])], [laid([[98, 456], [136, 436], [171, 420], [205, 406], [230, 398]])],
      ...S2.map((s) => [[...laid([[s * 30, 532], [s * 62, 557], [s * 98, 581], [s * 134, 599]]), ...round(s)]]),
    ], onto),
    (() => {
      const z0 = lie(0, 520, 0)[2] + 5, tilt = (y) => z0 + (y - 512) * 0.0, face = outline([[-30, 512], [30, 512], [32, 530], [29, 552], [20, 564], [0, 579], [-20, 564], [-29, 552], [-32, 530]], z0, z0 + 19, { round: 3 }), S = [[-18, 516], [-18, 500], [-12, 490], [0, 486], [12, 490], [18, 500], [18, 516]].map(([x, y]) => [x, y, z0 + 9]),
        key = (x, y) => min(hypot(x, y - 540) - 6, max(abs(x) - 2 - 0.12 * max(0, y - 545), abs(y - 551) - 9));
      return on('padlock', [form((x, y, z) => max(face(x, y, z), z > z0 + 9 ? 5 - key(x, y) - max(0, z0 + 12 - z) - 5 : -9)), form(any(...S.slice(1).map((p, i) => capsule(S[i], p, 4.4))))], [0, 532, z0 + 9], 56, 1.7, 700, { skin: only('torso'), art: (x, y, z) => ({ view: 'lock', f: [544 + x, y], s: [1397 + (z - z0 - 9) * 1.1, y] }) });
    })(),
  );
  return P;
}
// what hangs from the belt: held to the waist at the top, on a bone of its own further down
const hang = (bone) => (b) => (b > A.HP + 0.07 ? A.spine(0, b) : A.two('hips', bone, step(0, -0.11, b - A.HP)));
function apron() {
  const m = new Raw(false), hem = [[-72, 800], [-66, 850], [-55, 880], [-48, 905], [-38, 899], [-30, 926], [-20, 922], [-8, 950], [0, 970], [10, 944], [20, 928], [30, 915], [40, 899], [50, 890], [60, 860], [72, 800]], R = (y) => 121 + 0.17 * (y - 690), g = [];
  for (let i = 0; i <= 24; i++) { const x = -72 + i * 6, e = line(hem, x); g.push(Array.from({ length: 6 }, (_, j) => { const y = mix(700, e, j / 5), r = R(y) + 3 * sin(x * 0.16) * (j / 5), z = 0.86 * Math.sqrt(r * r - x * x); return m.v([x * K, my(y), z * K], [x, 8, z / 0.8], 0x888888, Object.entries(hang('front')(my(y))).map(([b, w]) => [+b, w])); })); }
  for (let i = 0; i < 24; i++) for (let j = 0; j < 5; j++) { m.t(g[i][j], g[i + 1][j + 1], g[i + 1][j]); m.t(g[i][j], g[i][j + 1], g[i + 1][j + 1]); }
  return { name: 'apron', raw: m.mesh, art: (x, y, z) => ({ f: [544 + x / K, py(y)] }) };
}

/* ==================== BOOTS ==================== */
const ridge = (y) => line([[880, 446], [925, 440], [970, 429], [1020, 420], [1050, 418], [1100, 411], [1150, 406], [1240, 402], [1345, 402], [1380, 394], [1420, 378], [1462, 360]], y),
  sideAt = (y) => line([[900, 1262], [1100, 1258], [1160, 1246], [1200, 1238], [1300, 1230], [1350, 1220], [1400, 1213]], y);
function boots() {
  const P = [{ ...part({ name: 'mail', mid: [0, 935], reach: 330, cell: 7.4, tris: 170, skin: () => 0, prims: A.inHips([ell(0.172, 0.12, 0.13, { p: [0, -0.02, -0.005], ...A.MAIL }), ell(0.086, 0.09, 0.07, { p: [0.08, -0.07, -0.05], ...A.MAIL, k: 0.04, mirror: true }), cap([0.106, -0.06, 0], [0.118, -0.535, -0.004], 0.108, 0.078, { ...A.MAIL, mirror: true, k: 0.03 })]) }), skin: A.legSkin, ao: 0.75 }];
  for (const s of S2) {
    const n = RL(s), Q = (x) => s * x - 72, leg = (f, o) => form((x, y, z) => f(Q(x), y, z), o),
      art = (kx = 1) => (x, y, z) => { const q = Q(x) * kx, r = ridge(y); return { f: [544 + s * (544 - r + q), y], s: [sideAt(y) + z * (y < 1050 ? 0.86 : 1), y], ...(y > 1130 ? { bv: 'heels', b: [1920 - s * (133 + q), y] } : {}) }; },
      on = (name, bone, prims, mid, reach, cell, tris, o) => part({ name, prims, mid: [s * (72 + mid[0]), mid[1], mid[2]], reach, cell, tris, skin: typeof bone === 'string' ? only(bone + n) : bone, art: art(), ...o }),
      ankle = (x, y) => A.two('sn' + n, 'ft' + n, step(1376, 1420, y));
    const calf0 = loft([[1120, 0, 52, -58, 46], [1150, 0, 52, -64, 47], [1175, 0, 52, -70, 47], [1200, 0, 49, -69, 46], [1240, 0, 44, -61, 43], [1280, 0, 39, -51, 39], [1310, 0, 37, -46, 37], [1350, 0, 38, -46, 38], [1400, 0, 42, -48, 42]], { soft: 6 }),
      calf = (q, y, z) => calf0(q, y, z) - 4 * max(0, 1 - abs(q) / 9) * step(0, 14, z),
      vee = (y0, k) => (q, y, z) => max(y - y0 + k * hypot(q, 0.5 * max(0, 30 - z)), 1118 - y, -z - 14);
    const thighD = (q, y, z) => { const t = clamp((1110 - y) / 245); return hypot(q + 2.4 * t, z - 7 * t) - mix(51, 80, t ** 0.7) - 7 * bump(q, 12) * step(0, 30, z); },
      cuisse = (q, y, z) => { let b = 1e9; [882, 925, 970, 1020].forEach((y0, i) => { const up = y0 + 0.85 * hypot(q, 0.35 * max(0, 40 - z)), e = max(up - y, y - up - 66, y - 1062, -z - 12), d = thighD(q, y, z) - 8 * step(60, 0, y - up); b = min(b, max(d - 1.8 * step(7, 4.5, y - up), -d - 5, e * 0.7)); }); return b; };
    const cop = (q, y, z) => max(ball(0, 1104, 26, 60, 66, 52)(q, y, z), (abs(q) * 0.42 + z - 79 + 0.35 * max(0, abs(y - 1102) - 6)) * 0.86), copE = (q, y, z) => max(1047 + 0.32 * abs(q) - y, y - 1153 + 0.5 * abs(q), -10 - z),
      wing = (q, y, z) => max(abs(q - 58 - 0.12 * max(0, -10 - z)) - 2.6, min(hypot(y - 1065, z + 36) - 27, hypot(y - 1112, z + 36) - 28, max(abs(y - 1090) - 22, abs(z + 6) - 24)));
    const toe = (f) => (q, y, z) => { const a = min(capsule([0, 1378, -9], [0, 1420, -9], 41, 41)(q, y, z)), b = capsule([0, 1419, -16], [0, 1432, 76], 39, 35)(q, y, z), c = capsule([0, 1433, 76], [0, 1449, 150], 35, 11)(q, y, z), h = capsule([0, 1392, 24], [0, 1437, 142], 7, 3)(q, y, z), sm = (u, v, k) => { const t = max(0, k - abs(u - v)) / k; return min(u, v) - t * t * k * 0.25; }; return f(sm(sm(sm(a, b, 16), c, 14), h, 18), q, y, z); },
      foot = toe((d, q, y, z) => { const w = (z - 34 - 0.35 * abs(q)) / 21; return max(d + (w > 0 && w < 5 ? 3.6 * (w - Math.floor(w)) - 1.6 : 0), y - 1461); }),
      cuff = toe((d, q, y, z) => { const e = max(1347 - y, y - line([[-50, 1374], [-34, 1376], [-8, 1402], [44, 1370], [60, 1366]], z)); const r = min(d, calf0(q, y, z) - 2) - 6; return max(r - 1.8 * step(-7, -4.5, e), -r - 6, e * 0.8); });
    P.push(
      on('cuisse', 'th', [leg(cuisse)], [0, 985, 10], 125, 3, 1500, { art: art(0.62) }),
      on('greave', ankle, [leg((q, y, z) => max(calf(q, y, z), 1146 - y, y - 1362)), leg((q, y, z) => max(calf(q, y, z) - 2.5, -calf(q, y, z), abs(y - 1213) - 9, z + 1)), leg((q, y, z) => max(calf(q, y, z) - 2.5, -calf(q, y, z), abs(y - 1156) - 8, z - 6))], [0, 1254, -10], 125, 3.2, 900),
      on('knee lames', 'sn', [leg((q, y, z) => { const e = vee(1241, 0.95)(q, y, z), d = calf(q, y, z) - 4 - 3 * step(1190, 1240, y); return max(d - 1.8 * step(-7, -4.5, e), -d - 4, e * 0.7); }), leg((q, y, z) => { const e = vee(1193, 0.72)(q, y, z), d = calf(q, y, z) - 9 - 4 * step(1140, 1192, y); return max(d - 1.8 * step(-7, -4.5, e), -d - 5, e * 0.8); })], [0, 1180, 10], 82, 2.8, 760),
      on('cop', 'sn', [leg((q, y, z) => { const e = copE(q, y, z); return max(cop(q, y, z) - 2 * step(-8, -5, e), -cop(q, y, z) - 9, e * 0.85); }), leg(wing)], [0, 1098, 15], 90, 2.8, 900),
      on('foot', ankle, [leg(foot)], [0, 1420, 50], 118, 3, 900, { art: (x, y, z) => ({ f: ((v) => [544 + s * (544 - ridge(v) + 1.22 * Q(x)), v])(z < -10 ? y : line([[-10, 1352], [20, 1370], [150, 1455]], z)), s: [1213 + z, y], bv: 'heels', b: [1920 - s * (130 + Q(x)), y] }) }),
      on('cuff', ankle, [leg(cuff)], [0, 1375, 0], 70, 2.8, 520, { art: art(1.0) }),
      chain('shackle', [0, 1].map((i) => [Array.from({ length: 28 }, (_, j) => { const a = (j / 28) * 2 * PI + i * 0.1, r = 46 + i * 2.5; return [s * 72 + r * sin(a), [1321, 1336][i] + (i ? 5 : -7) * cos(a + i * 2.2) + 3 * sin(a * 2 + i), -4 + (r + 5) * cos(a)]; }), true]), ankle),
    );
  }
  return P;
}

const make = { helm3: helm(), chest3: chest(), boots3: boots() },
  // the plain figure that throws the shadow
  low = (L, tris) => { const Q = L.filter((q) => q.prims); return { cell: 0.018, tris, span: 1.25, center: [0, 1.1, 0], slack: 0.05, prims: Q.flatMap((q) => q.prims), skin: (x, y, z) => { let d = 9, s; for (const q of Q) { const e = abs(eval1(q.prims, x, y, z)); if (e < d) [d, s] = [e, q.skin]; } return s(x, y, z); } }; },
  LOW = { helm3: 170, chest3: 480, boots3: 260 }, only1 = process.argv[2], pieces = {}, t = Date.now();
for (const k in make) if (!only1 || only1 === k) pieces[k] = { main: make[k], low: [low(make[k], LOW[k])] };
forge(import.meta.url, pieces, async () => {
  const out = only1 ? (await import('../js/mesh/condemned.js')).default : {};
  for (const [k, g] of Object.entries(pieces)) {
    out[k] = {};
    for (const [j, L] of Object.entries(g)) { const [o, M] = finish('condemned', L, true); out[k][j] = o; console.log(`${k}.${j}: ${M.p.length / 3} vertices, ${M.i.length / 3} triangles`); }
  }
  // the ends of the shackles, broken off: one link, along x, and where they hang from, off the knee's own joint. js/gear.js trails them after him
  const m = new Raw(false);
  links(m, (u) => [(u - 0.5) * 13.7 * K, 0, 0], 1, 13.7 * K * 1.12, 0.55, 0.2, 10);
  m.mesh.c = m.mesh.c.map((_, i) => [0.1, 0.087, 0.08][i % 3]);
  out.link = pack(m.mesh);
  out.trails = [['snR', 37, -26], ['snL', -37, -26], ['snL', 42, -20]].map(([b, x, z]) => [b, [x * K, my(1338) - 0.525, z * K].map((v) => +v.toFixed(4))]);
  save('condemned', out, t);
});
