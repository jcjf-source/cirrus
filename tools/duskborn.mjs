// The Duskborn Champion: the Gladiator's second suit (helm1, chest1, gloves1, boots1), after concept-art/hero/turnaround_tier_duskborn.jpg and
// callouts_tier_duskborn.jpg. A visor that comes to a point, a crest of thorns, wheels at the shoulders. Run tools/skin_tiers.py duskborn first.
// The measures are explained in tierkit.mjs.
import { studio, any, plate, only, horn, loft, outline, capsule, ball, line, clamp, step, bump, mix, smooth, max, min, abs, hypot, sin, cos, atan2, PI, A, ell, cap, place, S2, RL, K, inFrame, platedArms, platedLegs, shoulder, armLames, hang, thorns, trunkMail, tassets, belt, fit } from './tierkit.mjs';

const C = 396.5, B = 2357, T = 1336, st = studio({ floor: 1457.5, C, B, T, mail: ['back', B - 80, 797, 160, 88] }), { form, part, wrapped, sheet } = st;
// one painted thorn does for all of them: the one at the top of his helm
const thorn = (t, u) => ({ view: 'helm', f: [310 + 11 * u * (0.15 + 0.85 * t), mix(392, 462, t)] });

/* ==================== HELM ==================== */
function helm() {
  const skin = only('head'), Y = [[130, 387], [163, 465], [278, 728], [366, 940]],
    near = (x, y) => ({ view: 'helm', f: [310 + 2.45 * x, line(Y, y)] }),
    hid = [[163, 0], [180, 8], [195, 16], [208, 28], [213, 50], [300, 50]],
    art = (x, y, z) => ({ f: [C + Math.sign(x) * max(abs(x), line(hid, y)), max(y, 172)], s: [T + min(z, line([[165, 45], [190, 36], [215, 18], [230, 4], [250, 0]], y)), max(y, line([[-70, 196], [-50, 178], [-14, 168], [30, 172]], z))], b: [B - x, max(y, 170)] }),
    on = (name, prims, mid, reach, cell, tris, o) => part({ name, prims, mid, reach, cell, tris, skin, art, ...o });
  const dome = loft([[162, 0, 5, -12, 8], [166, 0, 27, -36, 24], [175, 0, 41, -56, 38], [190, 0, 54, -70, 50], [210, 0, 62, -80, 60], [235, 0, 66, -84, 65], [260, 0, 66, -84, 66], [282, 0, 64, -80, 66], [300, 0, 65, -81, 66], [340, 0, 65, -81, 66]], { soft: 4 }),
    skull = (x, y, z) => dome(x, y, z) - 4 * bump(x, 6) * step(262, 240, y) - 1.6 * bump(abs(x) - 0.5 * hypot(x, 50), 3.5) * step(262, 235, y) * step(168, 190, y) - (z < 0 ? 17 * step(278, 306, y) ** 1.4 * step(-14, -40, z) : 0),
    ridge = smooth([[0, 178, 42], [0, 170, 16], [0, 168, -14], [0, 175, -46], [0, 193, -68], [0, 220, -81], [0, 250, -83]], 3),
    under = (x, y, z) => y - line([[-100, 304], [-45, 310], [-28, 306], [-14, 300], [20, 312], [60, 318]], z);
  const plan = [[0, 99], [52, 47], [63, 20], [68, -8], [69, -40]], lean = (y, q) => (y < 278 ? (y - 278) * 0.243 : (278 - y) * 0.26) * step(70, 48, q),
    arch = (x, y, z) => { const q = abs(x), w = z - lean(y, q); let d = 1e9; for (let i = 1; i < plan.length; i++) { const [ax, az] = plan[i - 1], [bx, bz] = plan[i], ex = bx - ax, ez = bz - az, t = clamp(((q - ax) * ex + (w - az) * ez) / (ex * ex + ez * ez)); d = min(d, hypot(q - ax - ex * t, w - az - ez * t)); } return (q > 69 || w > line(plan, q) ? d : -d) * 0.95; };
  const up = [[0, 163], [5, 178], [12, 193], [22, 206], [32, 212], [40, 214], [47, 210], [50, 222], [60, 232], [69, 240]], low = [[0, 273], [52, 257], [69, 252]],
    top = [[0, 283], [52, 266], [69, 252]], jaw = [[0, 366], [45, 321], [53, 316], [60, 302], [69, 284]],
    brow = (x, y, z) => { const q = abs(x); return max(line(up, q) - y, y - line(low, q), -16 - z); },
    face = (x, y, z) => { const q = abs(x); return max(line(top, q) - y, y - line(jaw, q), -14 - 0.5 * (y - 260) - z); };
  // eight breaths in the visor, four a side
  const slits = (x, y) => { const q = abs(x); return min(...[11, 20, 29, 38].map((a, i) => max(abs(q - a + (y - 310) * 0.06) - 2.1, line([[0, 292], [3, 284]], i) - y, y - line([[0, 342], [3, 316]], i)))); };
  const visor = (x, y, z) => (abs(x) < 53 ? near(x, y) : art(x, y, z)), front = (x, y, z) => ({ f: [C + x, y], s: [T + z, y] });
  return [
    on('dark', [form(capsule([0, 238, 4], [0, 326, 12], 57, 51), { color: 0x000000 })], [0, 280, 6], 106, 7, 90, { art: undefined }),
    on('skull', [form((x, y, z) => max(skull(x, y, z), -skull(x, y, z) - 5 - 40 * step(200, 184, y), under(x, y, z) * 0.8, min(z - 34, y - 222), 163 - y)), form(any(...ridge.slice(1).map((b, i) => capsule(ridge[i], b, 5.5))), { k: 0.004 })], [0, 236, -8], 118, 2.7, 1500),
    on('brow', [form((x, y, z) => plate(arch(x, y, z) - 4 - 2.5 * bump(x, 4), brow(x, y, z), 5, 2.2, 5))], [0, 220, 40], 90, 2.2, 1100, { art: (x, y, z) => (abs(x) < 53 ? near(x, y) : front(x, y, z)) }),
    on('visor', [form((x, y, z) => max(plate(arch(x, y, z) - 1.5 - 2 * bump(x, 3.5), face(x, y, z), 5, 1.8, 5), 0.8 * -slits(x, y)))], [0, 300, 40], 100, 2.1, 2000, { art: (x, y, z) => (abs(x) < 53 ? near(x, y) : front(x, y, z)) }),
    on('hinge', S2.map((s) => form((x, y, z) => { const q = s * x; return max(hypot(y - 256, z - 2) - 13 + 4 * step(72, 75, q), abs(q - 70) - 6); })), [0, 256, 2], 82, 2.4, 160, { art: front }),
    thorns(st, 'crest', skin, thorn, [
      [[0, 174, -14], [0, 128, -14], 8.5], [[0, 184, 26], [0, 146, 40], 7.5], [[0, 187, -56], [0, 150, -75], 7.5], [[0, 218, -78], [0, 194, -106], 7], [[0, 246, -82], [0, 231, -112], 6.5],
      ...S2.flatMap((s) => [[[s * 29, 180, -8], [s * 40, 150, -8], 7], [[s * 49, 200, -14], [s * 71, 178, -16], 7]]),
    ]),
  ];
}

/* ==================== CHEST ==================== */
function chest() {
  const body = loft([[340, 0, 80, -58, 56], [370, 0, 103, -84, 78], [400, 0, 122, -98, 95], [440, 0, 136, -106, 108], [480, 0, 141, -108, 114], [520, 0, 139, -104, 114], [560, 0, 134, -94, 110], [600, 0, 126, -82, 104], [640, 0, 122, -74, 99], [690, 0, 130, -78, 103], [745, 0, 148, -90, 115]], { soft: 9 }),
    breast = (x, y, z) => body(x, y, z) - 6 * max(0, 1 - abs(x) / 15) * step(0, 20, z) * step(640, 600, y),
    hole = (x, y, z) => (1 - hypot((z + 16) / (z > -16 ? 92 : 50), (y - 462) / 82)) * 60, breastE = (x, y, z) => max(346 - y, y - 660, abs(x) > 94 ? hole(x, y, z) : -30),
    art = wrapped([[395, 98], [440, 98], [480, 110], [520, 131], [560, 131], [600, 124], [650, 121], [700, 134]], 104, 350),
    on = (name, prims, mid, reach, cell, tris, o) => part({ name, prims, mid, reach, cell, tris, skin: (x, y, z, a, b) => A.spine(a, b), art, ...o });
  const collar = (x, y, z) => (hypot(x, (z + 4) * 1.02) - line([[304, 66], [330, 68], [345, 76], [362, 94], [385, 122], [420, 150]], y)) * 0.7, collarE = (x, y, z) => max(318 - y, y - 392 + 0.12 * abs(x), z - 6),
    gorget = (x, y, z) => { const e = max(y - 412 + 0.42 * abs(x), 344 - y, z); return max(body(x, y, z) - 7 - 2 * step(-8, -5, e), -body(x, y, z) - 2, e * 0.8); };
  // the scarf: three folds of heavy cloth, deepest in front
  const scarf = [[352, 74, 13, 9], [366, 86, 15, 17], [384, 97, 15, 19]].map(([y0, r, h, sag], i) => (x, y, z) => { const a = atan2(x, z), yy = y0 + sag * cos(a) - 12 * step(1, 2.6, abs(a)) + 3 * sin(a * 3 + i * 2), R = r + 2.5 * sin(a * 5 + i * 1.7); return (hypot(hypot(x * 0.93, (z + 2) * 0.98) - R, (y - yy) * 0.92) - h - 1.6 * sin(a * 11 + y * 0.13 + i)) * 0.7; });
  const P = [
    trunkMail(st, breast, breastE),
    on('breast', [form((x, y, z) => plate(breast(x, y, z), breastE(x, y, z), 7, 2.4, 6))], [0, 500], 215, 3.5, 2100),
    on('collar', [form((x, y, z) => plate(collar(x, y, z), collarE(x, y, z), 5, 2, 5)), form(gorget)], [0, 362, -20], 145, 3, 1000, { skin: only('torso') }),
    on('scarf', [form((x, y, z) => max(any(...scarf)(x, y, z), -z - 40))], [0, 372, 30], 130, 3.4, 1300, { skin: only('torso'), art: (x, y) => { const q = min(abs(x), 88), lo = line([[0, 374], [45, 344], [70, 334]], q), hi = line([[0, 412], [50, 402], [88, 380]], q), v = lo + abs(y - lo); return { f: [C + Math.sign(x) * q, v > hi ? 2 * hi - v : v], matte: 1 }; } }),
    ...belt(st, body, { y: [[-122, 652], [-40, 668], [0, 680], [40, 686], [122, 650]], half: 15, buckle: -10, strap: [38, 858], art, front: [[0, 740], [70, 712], [130, 694]], back: [[0, 783], [60, 756], [125, 704]] }),
    ...tassets(st, { lows: [780, 820, 870, 928], tops: [690, 768, 810, 858], out: [[690, 141], [745, 150], [780, 161], [815, 171], [865, 182], [925, 191]], inn: [[690, 54], [740, 58], [780, 80], [830, 96], [880, 117]] }),
    sheet({ name: 'apron', from: -0.62, to: 0.62, n: 26, top: 700, R: [[700, 116], [965, 146]], hem: (a) => { const x = abs(a) * 125; return line([[0, 968], [18, 930], [38, 902], [56, 872], [80, 800]], x) + (x > 4 && x < 60 ? 6 * sin(x * 0.9) : 0); }, bone: () => 'front', art: (x, y) => ({ f: [C + Math.sign(x) * (abs(x) > 54 ? 108 - abs(x) : abs(x)), y], matte: 0.45 }) }),
    // the mail behind. Its upper rows are under the plates in the painting, so they take the rows further down
    ...[[700, 800, 2, 90], [800, 0, 3, 0]].map(([top, low, rows, by]) => sheet({ name: 'skirt', from: PI - 1.15, to: PI + 1.15, n: 44, rows, top, fold: 0, R: [[700, 124], [800, 147], [955, 168]], hem: (a) => low || 922 + 34 * (2 / PI) * Math.asin(sin((a - PI) * 24)) - 22 * abs(a - PI), bone: (a) => (abs(a - PI) < 0.5 ? 'back' : a < PI ? 'skL' : 'skR'), art: (x, y) => ({ view: 'back', f: [B - 0.78 * x, y + by] }) })),
  ];
  for (const s of S2) P.push(
    ...shoulder(st, s, {
      dome: [-4, 450, 0, 94, 104, 84], side: 1289, rim: [[0, 447], [0.6, 453], [1.1, 464], [1.45, 479], [1.62, 481], [2, 468], [2.5, 436], [2.9, 411], [3.2, 408]],
      guard: (u, y, z) => u - line([[300, -29], [350, -36], [395, -50], [420, -62]], y) + 0.0026 * z * z, guardE: (y, z) => max((hypot(z / 92, (y - 412) / 102) - 1) * 88, y - 418, -52 - z),
      lames: armLames(st, { up: [156, 422, 0.282, 0.959], side: 1289, ends: [66, 97, 128] }),
    }),
    thorns(st, 'spikes', () => A.two('sh' + RL(s), 'ua' + RL(s), 0.06), thorn, [[[s * 178, 362, 0], [s * 197, 306, 0], 12], [[s * 219, 392, 0], [s * 257, 356, 0], 12], [[s * 182, 372, -42], [s * 196, 326, -66], 10]], 300),
    // the wheel he is broken on, or breaks others on
    part({ name: 'wheel', mid: [s * 108, 457, 80], reach: 40, cell: 2.2, tris: 420, skin: () => A.two('torso', 'sh' + RL(s), 0.6), art: (x, y) => ({ f: [C + x, y] }), prims: [form((x, y, z) => { const a = 0.42, X = s * x - 108, Z = z - 82, u = X * cos(a) - Z * sin(a), w = X * sin(a) + Z * cos(a), r = hypot(u * 0.98, y - 457), t = atan2(y - 457, u); return max(r - 33, -w - 9, w - (r > 25 ? 5 : 1 + 2.5 * bump(((t / (PI / 4)) % 1 + 1.5) % 1 - 0.5, 0.16) + 7 * max(0, 1 - r / 10))); })] }),
  );
  return P;
}

const arms = platedArms(st, {
    front: [163, 598, -0.308, 0.951], sd: [1290, 600, 0.385, 0.923], bk: [2146, 602, -0.28, 0.96], top: [[0, 34], [20, 48], [46, 74]],
    back: (h, v) => [line([[0, 2122], [0.45, 2052], [1, 2045]], h) + v * line([[0, 58], [0.45, 78], [1, 58]], h), line([[0, 700], [0.45, 820], [1, 1045]], h)],
    thumb: (h, v) => [line([[0, 2206], [0.5, 2212], [1, 2188]], h) + v * 22, line([[0, 765], [0.5, 850], [1, 970]], h)],
  });
fit(import.meta.url, 'duskborn', { helm1: { main: helm() }, chest1: { main: chest() }, gloves1: { main: arms }, boots1: { main: platedLegs(st) } }, { soft: { belt: 0.6, strap: 0.6, 'knee strap': 0.6 } });
