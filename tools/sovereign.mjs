// The Eclipse Sovereign: the Gladiator's third suit (helm2, chest2, gloves2, boots2), after concept-art/hero/turnaround_tier_eclipse.jpg and
// callouts_tier_eclipse.jpg. A skull under a crown of tines, claws at the shoulders, a black sun on his breast. Run tools/skin_tiers.py sovereign first.
// The measures are explained in tierkit.mjs.
import { studio, any, plate, only, horn, melt, loft, outline, capsule, ball, line, clamp, step, bump, mix, max, min, abs, hypot, sin, cos, atan2, PI, A, S2, RL, hang, platedArms, platedLegs, armLames, trunkMail, tassets, fit } from './tierkit.mjs';

const C = 418, B = 2298, T = 1343, SH = 156, st = studio({ floor: 1460, C, B, T, mail: ['back', B - 80, 800, 160, 88] }), { form, part, wrapped, sheet } = st;

/* ==================== HELM ==================== */
function helm() {
  const skin = only('head'), Y = [[98, 347], [226, 642], [272, 745], [362, 968]],
    near = (x, y) => ({ view: 'helm', f: [301 + 2.17 * x, line(Y, y)] }),
    art = (x, y, z) => ({ f: [C + x, y], s: [T + z, y], b: [B - x, y - 3] }),
    on = (name, prims, mid, reach, cell, tris, o) => part({ name, prims: prims.map((f) => form(f)), mid, reach, cell, tris, skin, art, ...o });
  const dome = loft([[171, 0, 5, -10, 12], [176, 0, 26, -28, 32], [188, 0, 43, -46, 50], [205, 0, 55, -59, 62], [225, 0, 62, -67, 70], [255, 0, 64, -69, 72], [285, 0, 64, -70, 70], [300, 0, 65, -74, 66], [312, 0, 67, -86, 66], [340, 0, 67, -88, 66]], { soft: 4 }),
    // two lames down his nape
    nape = (x, y, z) => { const v = y - 0.22 * (z + 70), k = step(-6, -26, z) + 0.6 * step(20, -6, z) * step(-26, -6, z); return clamp(k) * ((v > 253 && v < 281 ? 3.4 * step(253, 280, v) : 0) + (v >= 281 ? 1 + 4 * step(281, 312, v) : 0)); },
    skull = (x, y, z) => dome(x, y, z) - nape(x, y, z) - 2 * bump(x, 5) * step(228, 215, y),
    under = (x, y, z) => y - line([[-95, 304], [-40, 313], [8, 322], [16, 300], [60, 292]], z);
  // the crown: a ring with a ridge about it, drawn up into a tine and down into a thorn at eleven places. [bearing, the height of its tip]
  const Z0 = 6, AX = 79, AZ = 90, TINES = [[0.76, 166], [1.29, 136], [1.79, 156], [2.32, 171], [2.84, 153]],
    ringA = (x, z) => atan2(x / AX, (z - Z0) / AZ), near1 = (a) => min(...[0, ...TINES.map((t) => t[0])].map((t) => abs(abs(a) - t))) * 82, onRing = (a, k = 1) => [sin(a) * AX * k, Z0 + cos(a) * AZ * k],
    ring = (x, y, z) => { const a = ringA(x, z), q = near1(a), R = 5.5 * max(0, 1 - abs(y - 227) / 13) * (0.55 + 0.75 * Math.exp(-q / 7)) + 7 * bump(a, 0.12) * step(262, 232, y); return (hypot(x / AX, (z - Z0) / AZ) - 1) * 84 - R; },
    ringE = (x, y, z) => { const a = ringA(x, z), q = near1(a), c = bump(a, 0.16); return max(221 - (17 + 8 * c) * Math.exp(-q / 6.5) - y, y - (237 + 24 * Math.exp(-q / 7.5) + 4 * c)); },
    tine = (s, [a, tip]) => { const [x, z] = onRing(s * a), y = [226, 205, mix(205, tip, 0.45), tip]; return [[x, y[0], z, 8.2], [x * 1.02, y[1], z, 5.8], [x * 1.01, y[2], z + 1, 4.6], [x * 0.88, y[3], z + 4, 0.35]]; },
    // every tine is the one painted best, on the right of the callout
    tineArt = (P) => (x, y, z, n) => { const t = clamp((y - P[3][1]) / (222 - P[3][1])); return { view: 'helm', f: [line([[0, 395], [0.45, 402], [1, 414]], t) + clamp(0.75 * n[0] + 0.5 * n[2], -0.9, 0.9) * line([[0, 1], [0.4, 9], [0.9, 13], [1, 16]], t), mix(506, 622, t)] }; },
    spire = (x, y, z) => { const w = line([[98, 0.4], [156, 12], [164, 9.5], [195, 10], [222, 15]], y), d = line([[98, 0.4], [156, 8], [164, 6.5], [222, 8]], y), z0 = line([[98, 81], [165, 92], [222, 98]], y); return max((abs(x) / w + abs(z - z0) / d - 1) * min(w, d) * 0.8, 97 - y, y - 226); };
  // the skull: brow, sockets, the bone of the cheek, the teeth between two long plates
  const P0 = [[222, 82], [250, 90], [262, 89], [272, 85], [282, 92], [290, 88], [300, 86], [322, 88], [345, 83], [366, 77]], W = [[225, 61], [250, 61], [270, 63], [288, 62], [300, 57], [325, 56], [345, 52], [366, 46]],
    eye = (x, y) => { const q = abs(x) - 27, v = y - 273 + 0.2 * q; return hypot(q / 16.5, v / 10) - 1; },
    mask = (x, y, z) => {
      const q = abs(x), w = line(W, y), p = line(P0, y) - 4, n = (max(0, q / w) ** 2.2 + (max(0, z - 4) / max(1, p - 4)) ** 2.2) ** (1 / 2.2), d = (n - 1) * 60;
      return d - 5 * bump(y - 289 + 0.18 * (q - 40), 7) * step(14, 34, q) - 6 * bump(y - 257 - 0.16 * q, 6) * step(2, 14, q) * step(60, 40, q) - 5 * bump(q, 5) * bump(y - 281, 9)
        + 13 * step(0.12, -0.3, eye(x, y)) + 8 * step(2, -1.5, max(abs(y - 295) - 8, q - 1.5 - 0.42 * (y - 285))) // nose
        + 5 * bump(q - 19, 2.4) * step(300, 312, y) + 6 * step(2.5, 0, abs(y - 329) - 3.5) * step(18, 15, q) // round the jaw, and between the teeth
        + 1.6 * step(0.35, 0.05, abs(((q + 3.6) / 7.2) % 1 - 0.0)) * step(17, 15, q) * step(306, 310, y) * step(343, 339, y)
        + 9 * step(2, -1, (hypot((q - 34 - 0.1 * (y - 310)) / 4.5, (y - 311) / 14) - 1) * 4.5);
    },
    maskE = (x, y, z) => { const q = abs(x), low = line([[0, 363], [16, 352], [17.5, 350], [19, 368], [21, 368], [30, 353], [44, 340], [50, 330], [56, 334], [70, 330]], q); return max((y - low) * 0.7, line([[222, 34], [252, 32], [262, -6], [284, -6], [294, 20], [322, 26], [345, 48], [367, 70]], y) - z, 226 - y); };
  const faceArt = (x, y, z) => (abs(x) < 51 ? near(x, y) : { f: [C + x, y], s: [T + z, y] });
  const tines = S2.flatMap((s) => TINES.map((t) => tine(s, t))), crownArt = (x, y, z) => { const a = ringA(x, z); return abs(a) < 0.95 ? near(x * (84 / 90), y) : { f: [C + x, y], s: [T + z, y], b: [B - x, y - 3] }; };
  return [
    part({ name: 'dark', prims: [form(ball(0, 268, 4, 52, 76, 60), { color: 0x000000 })], mid: [0, 268, 4], reach: 82, cell: 7, tris: 90, skin }),
    on('skull', [(x, y, z) => max(skull(x, y, z), -skull(x, y, z) - 5 - 40 * step(200, 184, y), under(x, y, z) * 0.8, min(z - 34, y - 230), 171 - y)], [0, 246, -8], 104, 2.7, 1050),
    on('mask', [(x, y, z) => { const d = mask(x, y, z); return max(d, -d - 20, maskE(x, y, z)) * 0.8; }], [0, 296, 40], 88, 1.75, 2700, { art: faceArt }),
    on('hinge', S2.map((s) => (x, y, z) => max(hypot(y - 268, z - 2) - 11, abs(s * x - 66) - 5)), [0, 268, 2], 78, 2.6, 110),
    on('crown', [(x, y, z) => plate(ring(x, y, z), ringE(x, y, z), 6, 0, 5)], [0, 230, 6], 108, 2.1, 1750, { art: crownArt }),
    on('spire', [spire], [0, 162, 88], 72, 1.9, 300, { art: near }),
    ...tines.map((P) => on('tine', [horn(P, 3)], [P[1][0], (P[0][1] + P[3][1]) / 2, P[1][2]], 56, 1.9, 104, { art: tineArt(P) })),
  ];
}

// the eclipse he carries behind him: a black disc clear of the crown, and what burns round its edge
const HALO = [0, 236, -138], RIMH = 114, halo = {
  main: [part({ name: 'disc', mid: HALO, reach: 120, cell: 5, tris: 130, ao: 0, line: false, skin: only('head'), prims: [form((x, y, z) => max(hypot(x, y - HALO[1]) - RIMH, abs(z - HALO[2]) - 4), { color: 0x000000 })] })],
  glow: [part({ name: 'corona', mid: HALO, reach: 180, cell: 3, tris: 420, ao: 0, skin: only('head'), prims: [form((x, y, z) => {
    const v = y - HALO[1], r = hypot(x, v), t = atan2(x, v), k = min(abs(x), abs(v)), ray = max(k - 4 * clamp((174 - r) / 64) ** 1.4, RIMH - 4 - r);
    return max(min(max(r - RIMH - 1.6 - 2.4 * sin(t * 3 + 1) ** 2, RIMH - 2.5 - r), ray), abs(z - HALO[2]) - 3.2);
  }, { color: 0xffb13c })] })],
};

/* ==================== CHEST ==================== */
const body = loft([[340, 0, 80, -64, 56], [370, 0, 105, -84, 78], [400, 0, 124, -98, 98], [440, 0, 137, -106, 113], [480, 0, 142, -108, 119], [520, 0, 140, -104, 119], [560, 0, 135, -94, 115], [600, 0, 127, -82, 109], [640, 0, 123, -74, 104], [690, 0, 131, -78, 104], [745, 0, 149, -90, 116]], { soft: 9 }),
  hips = (x, y, z) => body(x, min(y, 745), z), SUN = [0, 472];
function chest() {
  // plates that lie over one another below the sun, as scales do
  const scale = (x, y) => { const q = abs(x); return [[543, 34, 0.62], [592, 52, 0.5], [640, 60, 0.42]].reduce((m, [y0, w, k]) => max(m, q < w + 14 ? 3.2 * step(-22, 0, y - (y0 + 24 - k * q - 8 * bump(q - w, 12))) * step(1.5, -1.5, y - (y0 + 24 - k * q - 8 * bump(q - w, 12))) : 0), 0); },
    breast = (x, y, z) => body(x, y, z) - 5 * max(0, 1 - abs(x) / 15) * step(0, 20, z) * step(640, 600, y) - (z > 0 ? scale(x, y) : 0),
    hole = (x, y, z) => (1 - hypot((z + 16) / (z > -16 ? 92 : 50), (y - 464) / 82)) * 60, breastE = (x, y, z) => max((z > 0 ? 381 : 350) - y, y - 690, abs(x) > 94 ? hole(x, y, z) : -30),
    art = wrapped([[395, 88], [440, 88], [470, 100], [500, 124], [520, 131], [560, 130], [600, 124], [650, 121], [700, 134]], 108, 352),
    on = (name, prims, mid, reach, cell, tris, o) => part({ name, prims: prims.map((f) => form(f)), mid, reach, cell, tris, skin: (x, y, z, a, b) => A.spine(a, b), art, ...o }), torso = only('torso');
  const R = [[308, 86], [330, 81], [352, 78], [372, 86], [386, 96], [400, 98]],
    collar = (x, y, z) => (hypot(x, (z + 4) * 1.02) - line(R, y)) * 0.7,
    collarE = (x, y, z) => { const a = abs(atan2(x, z + 4)); return max(line([[0, 392], [0.28, 386], [0.52, 376], [0.72, 356], [0.84, 350], [1.0, 334], [1.35, 316], [1.7, 316], [2.2, 322]], a) - y, y - 400); },
    gorgetE = (x, y, z) => (z > 0 ? max(y - line([[0, 436], [36, 422], [68, 400], [90, 384]], abs(x)), line([[0, 389], [18, 386], [46, 376], [90, 371]], abs(x)) - y) : max(y - 415 + 0.42 * abs(x), 350 - y));
  const sun = (x, y, z) => { const r = hypot(x, y - SUN[1]), t = atan2(x, y - SUN[1]), d = body(x, y, z), k = abs((((t / (PI / 4)) % 1) + 1.5) % 1 - 0.5) * (PI / 4) * r, main = abs((((t / (PI / 2)) % 1) + 1.5) % 1 - 0.5) < 0.25, down = abs(t) < PI / 8, L = main ? (down ? 100 : 64) : 44, w = (main ? 8 : 5.5) * clamp((L - r) / (L - 24));
      return max(min(max(r - 30, d - 9 - 2.5 * bump(r - 26, 3.5)), max(k - w, r - L, d - 6 - 3 * clamp(1 - k / max(1, w)), 20 - r) * 0.8), -d - 2, -z); },
    orb = (() => { const z0 = 121; return ball(SUN[0], SUN[1], z0, 22, 22, 14); })();
  // the belt: gold, drawn down to a point, with a second under it
  const TOP = [[0, 670], [9, 684], [30, 693], [52, 688], [62, 667], [73, 684], [96, 680], [112, 668], [122, 652], [150, 650]], LOW = [[0, 774], [30, 749], [62, 726], [96, 706], [126, 696], [150, 694]],
    flat = (x, y, z) => ({ f: [C + clamp(x, -118, 118), y] }), front = (x, y, z, a, b) => hang('front')(b);
  const strip = (s) => (x, y, z) => { const X = abs(x - s * 44 - (s < 0 ? 0.5 : 0)), w = line([[735, 10.5], [856, 10.5], [860, 14], [868, 14], [888, 0.5]], y), zz = line([[735, 116], [760, 132], [888, 150]], y); return max(X - w, abs(z - zz) - 3 - (y > 856 ? 2 : 0) - (y < 780 ? 1 : 0), 728 - y, y - 888); };
  const P = [
    trunkMail(st, breast, breastE),
    on('breast', [(x, y, z) => plate(breast(x, y, z), breastE(x, y, z), 7, 2.2, 6)], [0, 510], 215, 3.3, 1750),
    on('collar', [(x, y, z) => plate(collar(x, y, z), collarE(x, y, z), 5, 2.4, 5)], [0, 356], 125, 2.8, 700, { skin: torso, art: (x, y, z) => ({ f: [C + clamp(x, -82, 82), max(y, 318)], b: [B - clamp(x, -62, 62), max(y, 322)] }) }),
    on('gorget', [(x, y, z) => { const e = gorgetE(x, y, z), d = min(body(x, y, z) - 7, 60); return max(d - 2 * step(-8, -5, e) - 4 * max(0, 1 - abs(x) / 9) * step(0, 9, z), -body(x, y, z) - 2, e * 0.8); }], [0, 392], 130, 3, 600, { skin: torso, art: (x, y, z) => ({ f: [C + clamp(x, -72, 72), y], b: [B - clamp(x, -100, 100), y] }) }),
    // purple cloth, caught under a clasp either side
    on('sash', S2.map((s) => (x, y, z) => { const d = any(capsule([s * 104, 356, 14], [s * 98, 374, 50], 10, 13), capsule([s * 98, 374, 50], [s * 88, 403, 70], 13, 11))(x, y, z); return d - 1.2 * sin((s * x + y * 0.3) * 0.62); }), [0, 372, 40], 135, 3, 420, { skin: torso, art: (x, y) => ({ f: [C + x, y] }) }),
    on('sun', [sun], [0, 490, 118], 88, 2, 900, { skin: torso, art: (x, y) => ({ f: [C + x, y] }) }),
    on('orb', [orb], [0, 472, 122], 30, 2, 220, { skin: torso, art: (x, y) => ({ f: [C + x, y] }) }),
    on('belt', [(x, y, z) => { const e = max(line(TOP, abs(x)) - y, y - line(LOW, abs(x)), -4 - z), d = hips(x, y, z) - 10 - 7 * max(0, 1 - abs(x) / 14) * step(0, 20, z); return plate(d, e, 7, 2.6, 6); }], [0, 712], 168, 2.8, 1100, { art: flat }),
    on('under', [(x, y, z) => { const e = max(700 - y, y - line([[0, 816], [40, 774], [62, 742], [80, 720]], abs(x)), abs(x) - 78, -z), d = hips(x, y, z) - 4 - 3 * max(0, 1 - abs(x) / 9); return plate(d, e, 6, 2, 6); }], [0, 758, 110], 88, 2.8, 420, { art: flat, skin: front }),
    on('girdle', [(x, y, z) => { const d = hips(x, y, z) - 9; return max(d, -d - 7, abs(y - 655) - 14, z - 2); }], [0, 655, -30], 150, 3.2, 260),
    on('fauld', [(x, y, z) => { const v = y + 0.24 * abs(x), e = max(664 - y, y - line([[0, 786], [60, 758], [125, 706]], abs(x)), z - 4), d = hips(x, y, z) - 2 - 5 * step(690, 728, v) * step(732, 729, v) - 3 * step(732, 780, v); return plate(d, e, 6, 2.2, 6); }], [0, 725, -40], 160, 3, 620),
    on('strips', S2.map(strip), [0, 810, 135], 92, 2.6, 420, { skin: front, art: (x, y) => ({ f: [C + x, y] }) }),
    ...tassets(st, { lows: [930], tops: [676], out: [[676, 146], [700, 148], [760, 158], [850, 182], [930, 194]], inn: [[676, 73], [740, 74], [930, 74]], straps: false, tris: 1000, flare: 10,
      edge: (k) => line([[0, 932], [0.1, 906], [0.29, 870], [0.35, 846], [0.55, 824], [0.61, 799], [0.94, 774], [1, 760]], k) }),
    sheet({ name: 'apron', from: -0.6, to: 0.6, n: 26, top: 700, R: [[700, 114], [965, 144]], fold: 2, hem: (a) => line([[0, 958], [16, 924], [33, 884], [50, 824], [66, 742], [90, 735]], abs(a) * 125), bone: () => 'front', art: (x, y) => ({ f: [C + clamp(x, -64, 64), max(y, 780)] }) }),
    // the mail behind: painted only from under the plates down, so its upper half is more of the same
    ...[[700, 800, 2, 90], [800, 0, 3, 0]].map(([top, low, rows, by]) => sheet({ name: 'skirt', from: PI - 1.15, to: PI + 1.15, n: 44, rows, top, fold: 0, R: [[700, 124], [800, 147], [955, 168]], hem: (a) => low || 924 + 34 * (2 / PI) * Math.asin(sin((a - PI) * 24)) - 22 * abs(a - PI), bone: (a) => (abs(a - PI) < 0.5 ? 'back' : a < PI ? 'skL' : 'skR'), art: (x, y) => ({ view: 'back', f: [B - 0.78 * x, y + by] }) })),
  ];
  for (const s of S2) P.push(...claw(s));
  return P;
}
// a shoulder: the dome with a gold rim drawn out into a point, a tall guard whose ends come down before and behind, and over it all a plate of horns
function claw(s) {
  const sh = () => A.two('sh' + RL(s), 'ua' + RL(s), 0.06), U = (x) => s * x - SH, SD = 1296,
    art = (x, y, z) => ({ f: [C + x, y], s: [SD + z, y], b: [B - x, y] }),
    a = (nm, f, mid, reach, cell, tris, o) => part({ name: nm, prims: f.map((g) => form((x, y, z) => g(U(x), y, z))), mid: [s * (SH + mid[0]), mid[1], mid[2]], reach, cell, tris, skin: sh, art, ...o });
  const dome0 = ball(-4, 452, 0, 94, 104, 84), out = (u, z) => abs(atan2(z, u + 4)),
    RIM = [[0, 486], [0.25, 474], [0.55, 472], [0.8, 480], [1.05, 470], [1.4, 478], [1.62, 474], [2, 462], [2.5, 438], [3.2, 410]],
    dome = (u, y, z) => dome0(u, y, z) - (8 + 27 * bump(out(u, z), 0.3)) * step(428, 488, y) * step(1.9, 1.2, out(u, z)),
    guard = (u, y, z) => u - line([[290, -10], [320, -26], [350, -36], [395, -50], [420, -60]], y) + 0.0026 * z * z,
    guardE = (y, z) => { const q = abs(z); return max((line([[0, 294], [18, 306], [46, 326], [54, 344], [78, 366], [84, 392], [104, 408], [112, 430]], q) - y) * 0.75, y - 420, q - 108); },
    flapE = outline([[-70, 424], [-64, 396], [-48, 380], [-14, 384], [4, 404], [12, 440], [-8, 462], [-21, 494], [-46, 474], [-58, 446]], -1e4, 1e4, { round: 1 });
  const LOWER = [[0, 442], [8, 428], [22, 416], [36, 424], [42, 432], [50, 418], [62, 426], [74, 444], [82, 428], [95, 420]],
    horns = [
      horn([[22, 386, 0, 26], [40, 352, 0, 16], [49, 322, 0, 8.5], [55, 289, 0, 0.5]], 4),
      horn([[56, 420, 0, 27], [84, 392, 0, 17], [105, 368, 0, 9], [125, 338, 0, 0.5]], 4),
      ...S2.flatMap((f) => [horn([[44, 414, f * 40, 24], [60, 402, f * 56, 13], [70, 390, f * 66, 7], [76, 370, f * 74, 0.5]], 4), horn([[68, 440, f * 22, 15], [88, 430, f * 32, 8], [112, 412, f * 42, 0.5]], 4)]),
    ],
    steel = (u, y, z) => { const e = max(y - line(LOWER, abs(z)), (line([[350, 12], [385, 26], [410, 30], [425, 52], [442, 70]], y) - u) * 0.5), d = dome(u, y, z) - 6, p = max(d - 1.5 * step(-5, -2, e), -d - 9, e * 0.75); return horns.reduce((m, h) => melt(m, max(h(u, y, z), -dome(u, y, z) - 2, (y - line(LOWER, abs(z))) * 0.7), 14), p); };
  return [
    a('dome', [(u, y, z) => { const e = max(y - line(RIM, out(u, z)), -guard(u, y, z)), d = dome(u, y, z); return max(d - 2.4 * step(-15, -12, e), -d - 5.5, e * 0.75); }], [6, 415, 0], 126, 2.7, 1200),
    ...[1, -1].map((f) => a('guard', [(u, y, z) => { const e = guardE(y, z), g = guard(u, y, z) * 0.85; return max(abs(g) - 3 - 1.8 * step(-9, -6, e), e, f * (30 - z)); }], [-46, 360, 0], 122, 2.6, f > 0 ? 320 : 500, { art: (x, y, z) => ({ f: [C + x, y], b: [B - x, y], ...(f < 0 ? { s: [SD + z * 0.95, y + 2] } : {}) }) })),
    a('flap', [(u, y, z) => { const e = max(flapE(u, y, 0), 20 - abs(z)), d = dome0(u, y, z) - 7 - 4 * step(450, 490, y); return plate(d, e, 7, 2.4, 6); }], [-28, 436, 0], 108, 2.6, 600, { art: (x, y, z) => ({ f: [C + x, y], b: [B - x, y] }) }),
    a('claws', [steel], [70, 376, 0], 106, 2.3, 1800),
    ...armLames(st, { up: [156, 424, 0.282, 0.959], side: SD, ends: [66, 97, 128], tris: 1100 })(s),
  ];
}
// what burns about the black sun
const glow = [part({ name: 'glow', mid: [0, 480, 126], reach: 84, cell: 1.7, tris: 420, ao: 0, skin: only('torso'), prims: [form((x, y, z) => { const r = hypot(x, y - SUN[1]), d = body(x, y, z), t = atan2(x, y - SUN[1]), k = abs((((t / (PI / 2)) % 1) + 1.5) % 1 - 0.5) * (PI / 2) * r, L = abs(t) < PI / 4 ? 92 : 56; return max(min(hypot(r - 25, d - 11.5) - 1.35, max(hypot(k, d - 9) - 1.9 * clamp((L - r) / 30), 27 - r)), -z); }, { color: 0xffb13c })] })];

const arms = platedArms(st, {
    front: [184.5, 600.5, -0.308, 0.951], sd: [1297, 602.5, 0.385, 0.923], bk: [2087, 604.5, -0.28, 0.96], top: [[0, 24], [20, 46], [46, 74]], cup: (a) => 24 * bump(a - 28, 10) + 12 * bump(a - 150, 10),
    back: (h, v) => [line([[0, 2151], [1, 2152]], h) + v * line([[0, 70], [0.45, 84], [1, 72]], h), line([[0, 790], [0.45, 905], [1, 1090]], h)],
    thumb: (h, v) => [line([[0, 2262], [0.5, 2280], [1, 2289]], h) + v * 15, line([[0, 825], [0.5, 890], [1, 985]], h)],
  }),
  legs = platedLegs(studio({ floor: 1457.5, C, B, T, mail: ['back', B - 80, 800, 160, 88] }), { side: 7, dy: 3 }),
  lighter = (P, k) => P.map((q) => (q.tris ? { ...q, tris: Math.round(q.tris * k) } : q));
fit(import.meta.url, 'sovereign', { helm2: { main: [...helm(), ...halo.main], glow: halo.glow }, chest2: { main: chest(), glow }, gloves2: { main: lighter(arms, 0.85) }, boots2: { main: lighter(legs, 0.8) } }, { soft: { sash: 1, strips: 0.6, girdle: 0.6, 'knee strap': 0.6 } });
