// The Pit Gladiator: what the Gladiator starts in (helm0, chest0, gloves0, boots0), after concept-art/hero/turnaround_tier_pit.jpg and
// callouts_tier_pit.jpg. A hood under a horned band, a quilted jerkin crossed by chains, leather on his sword arm and one looted pauldron on the
// other. Run tools/skin_tiers.py pit first. The measures are explained in tierkit.mjs; his right is s = -1.
import { Raw, studio, any, plate, only, horn, melt, loft, capsule, ball, line, clamp, step, bump, mix, max, min, abs, hypot, sin, cos, atan2, PI, A, S2, RL, K, smooth, inFrame, hand, armPart, mailArm, mailLegs, shoulder, armLames, hang, thorns, trunkMail, fit } from './tierkit.mjs';

const C = 471.5, B = 2248, T = 1357, SHY = 431.5, st = studio({ floor: 1467, C, B, T, mail: ['mail', 2293, 797, 128, 88] }), { form, part, chain, py, my } = st;
// what is not steel does not shine: 1 for cloth, less for leather
const matte = (m, ...Q) => Q.map((q) => ({ ...q, art: (...p) => { const a = q.art(...p); return a && { ...a, matte: a.view === 'palm' ? 0.6 : typeof m === 'function' ? m(...p) : m }; } })),
  iron = (x, y, z, n) => ({ view: 'chain', f: [8, 4 + 54 * clamp(0.45 + 0.45 * n[1] + 0.25 * n[2]) ** 1.3] }),
  // there and back again between a and b: cloth goes on where the painting of it stops
  fold = (v, a, b) => { const w = b - a, t = (((v - a) % (2 * w)) + 2 * w) % (2 * w); return a + (t > w ? 2 * w - t : t); },
  fray = (a, n, k = 0) => (2 / PI) * Math.asin(sin(a * n + k)) * 0.65 + 0.35 * sin(a * n * 2.7 + 1.3 + k);
// a strap along points [x, y, z], each with the way out of what it lies on
const strapOn = (P, w, th) => {
  const G = P.slice(1).map(([b, m], i) => { const [a, n] = P[i], d = b.map((v, k) => v - a[k]); return [a, n, m, d, hypot(...d)]; });
  return (x, y, z) => {
    let best = 1e9, at, t = 0;
    for (const g of G) { const [a, , , d, l] = g, X = x - a[0], Y = y - a[1], Z = z - a[2], u = clamp((X * d[0] + Y * d[1] + Z * d[2]) / l / l), e = (X - d[0] * u) ** 2 + (Y - d[1] * u) ** 2 + (Z - d[2] * u) ** 2; if (e < best) { best = e; at = g; t = u; } }
    const [a, n, m, d, l] = at, q = [x - a[0] - d[0] * t, y - a[1] - d[1] * t, z - a[2] - d[2] * t], N = [0, 1, 2].map((k) => mix(n[k], m[k], t)), h = (q[0] * N[0] + q[1] * N[1] + q[2] * N[2]) / hypot(...N), o = (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / l, s = Math.sqrt(max(0, best - h * h - o * o));
    return max(abs(h) - th - 1.2 * step(w - 5.5, w - 4, s), s - w, abs(o) - 3);
  };
};
// cloth one layer thick round a shape: at(a, y) is where it hangs at the bearing a (0 in front, his left is +)
function drape({ name, from, to, n, rows = 4, top, hem, at, skin, art }) {
  const m = new Raw(false), g = [], P = (a, y) => { const [x, z] = at(a, y); return [x * K, my(y), z * K]; };
  for (let i = 0; i <= n; i++) {
    const a = mix(from, to, i / n), e = hem(a, i);
    g.push(Array.from({ length: rows + 1 }, (_, j) => { const y = mix(top, e, j / rows), p = P(a, y), u = P(a + 0.02, y), v = P(a, y + 2), du = u.map((c, k) => c - p[k]), dv = v.map((c, k) => c - p[k]), N = [dv[1] * du[2] - dv[2] * du[1], dv[2] * du[0] - dv[0] * du[2], dv[0] * du[1] - dv[1] * du[0]], l = hypot(...N); return m.v(p, N.map((c) => c / l), 0x808080, Object.entries(skin(a, p[1], y)).map(([b, w]) => [+b, w])); }));
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { m.t(g[i][j], g[i + 1][j + 1], g[i + 1][j]); m.t(g[i][j], g[i][j + 1], g[i + 1][j + 1]); }
  return { name, raw: m.mesh, art: (x, y, z, q, v) => art(x / K, py(y), z / K, q) };
}

/* ==================== HELM ==================== */
const HY = [[165, 100], [218, 262], [250, 325], [364, 620], [420, 770]], near = (x, y) => ({ view: 'helm', f: [449 + 2.6 * x, line(HY, y)] });
function helm() {
  const skin = only('head'), art = (x, y, z) => ({ ...near(x, y), s: [T + min(z, y > 246 ? 40 : 60), y], b: [B - x, y] }), on = (name, prims, mid, reach, cell, tris, o) => part({ name, prims, mid, reach, cell, tris, skin, art, ...o });
  const cloth = loft([[162, 0, 5, -14, 4], [167, 0, 26, -36, 22], [177, 0, 40, -52, 40], [195, 0, 55, -67, 60], [212, 0, 63, -74, 72], [235, 0, 66, -76, 78], [262, 0, 69, -76, 76], [290, 0, 76, -79, 72], [315, 0, 85, -86, 68], [340, 0, 91, -93, 68], [372, 0, 92, -92, 66]], { soft: 5 }),
    hood = (x, y, z) => { const a = atan2(x, z); return max(cloth(x, y, z), ball(0, 240, -1, 74, 76, 86)(x, min(y, 240), z)) - 1.6 * bump(x, 4) * step(250, 215, y) - 3 * step(255, 310, y) * sin(a * 7 + 0.02 * y + 1) - 1.4 * step(250, 290, y) * sin(a * 13 + y * 0.03); },
    mouth = (x, y, z) => max(z > 0 ? abs(x) - line([[240, 57], [300, 60], [345, 50], [372, 40]], y) - 1.8 * sin(y * 0.33) : 9, 247 - y, 36 - z);
  const ring = loft([[205, 0, 69, -79, 90], [262, 0, 71, -80, 91]], { soft: 3 }), bandE = (y) => abs(y - 234) - 16;
  const plan = [[0, 101], [49, 55], [58, 40]], lean = (y) => (y - 280) * -0.24,
    arch = (x, y, z) => { const q = abs(x), w = z - lean(y); let d = 1e9; for (let i = 1; i < plan.length; i++) { const [ax, az] = plan[i - 1], [bx, bz] = plan[i], ex = bx - ax, ez = bz - az, t = clamp(((q - ax) * ex + (w - az) * ez) / (ex * ex + ez * ez)); d = min(d, hypot(q - ax - ex * t, w - az - ez * t)); } return (q > 58 || w > line(plan, q) ? d : -d) * 0.95; },
    face = (x, y, z) => { const q = abs(x); return max(line([[0, 280], [50, 264]], q) - y, y - line([[0, 368], [54, 326]], q), q - 54.5); },
    slits = (x, y) => { const q = abs(x); return min(...[[17, 291, 341], [26, 288, 334], [35, 286, 328], [45, 283, 316]].map(([a, t, b]) => max(abs(q - a + (y - 312) * 0.09) - 2.3, t - y, y - b))); };
  const gem = (x, y, z) => { const q = abs(x), e = max(q - 15.5, 206 + 1.1 * q - y, y - 269 + 1.1 * q); return max(z - 104 + 0.42 * q - 1.6 * step(-6, -4, e), 88 - z, e * 0.7); };
  const H = [[47, 235, 62, 11.5], [59, 229, 64, 12], [70, 214, 68, 11], [75, 197, 72, 9], [75, 180, 77, 6.4], [71, 166, 81, 3.6], [64, 152, 86, 1.3]];
  return [
    on('dark', [form(ball(0, 292, 2, 60, 84, 62), { color: 0x000000 })], [0, 292, 2], 90, 7, 100, { art: undefined }),
    ...matte(1, on('hood', [form((x, y, z) => max(hood(x, y, z), -mouth(x, y, z), y - 366))], [0, 265, -8], 122, 3, 1500, { art: (x, y, z) => ({ ...art(x, y, z), ...near(y > 198 && y < 225 && abs(x) < 20 ? (x < 0 ? -1 : 1) * (40 - abs(x)) : x, y) }) })),
    on('band', [form((x, y, z) => { const e = bandE(y), d = ring(x, y, z); return max(d - 1.8 * step(-6, -4, e), -d - 6, e); }), ...[30, 58, 85, 112, 140, 165].flatMap((a) => S2.map((s) => { const t = (a * PI) / 180, x = s * sin(t) * 70, z = cos(t) * (a < 90 ? 90 : 79) * (1 + 0.05 * sin(2 * t) ** 2); return form(ball(x, 235, z, 4, 4, 4)); }))], [0, 234, 5], 100, 2.6, 1150),
    on('gem', [form(gem)], [0, 238, 94], 38, 2, 220, { art: (x, y, z, n) => (abs(n[0]) > 0.8 ? { ...near(Math.sign(x) * (26 + (z - 96) * 0.6), 234 + (y - 238) * 0.3), tag: 1 } : near(x, y)) }),
    on('visor', [form((x, y, z) => max(plate(arch(x, y, z) - 1.5 - 2 * bump(x, 3.5), face(x, y, z), 5, 1.8, 5), -0.8 * slits(x, y)))], [0, 316, 62], 62, 2, 1500, { art: (x, y, z) => near(x - Math.sign(x) * max(0, 53 - z) * 0.35, y) }),
    ...S2.map((s) => on('horn', [form((x, y, z) => min(horn(H, 3)(s * x, y, z), capsule([44, 236, 61], [55, 232, 63], 14.5)(s * x, y, z)))], [s * 60, 196, 72], 56, 2.3, 460, { art: near })),
  ];
}

/* ==================== CHEST ==================== */
function chest() {
  const body = loft([[345, 0, 80, -52, 56], [375, 0, 103, -76, 78], [405, 0, 122, -95, 92], [445, 0, 137, -107, 103], [485, 0, 143, -111, 109], [525, 0, 142, -109, 112], [565, 0, 137, -101, 112], [605, 0, 131, -90, 111], [645, 0, 126, -80, 109], [690, 0, 131, -77, 110], [750, 0, 147, -92, 116]], { soft: 9 }),
    tab = (x, y) => min(...[489, 575, 623].map((v) => max(abs(y - v) - 9, abs(x - 2) - 36 + 0.7 * abs(y - v)))), knot = (x, y) => min(...[489, 575, 623].map((v) => abs(max(abs(y - v) - 9, abs(x - 2) - 12)) - 2)),
    jerkin = (x, y, z) => body(x, y, z) - (z > 0 ? 3 * step(1.5, -1.5, tab(x, y)) + 2.5 * step(1.5, -1.5, knot(x, y)) - 2 * bump(abs(x) - 58 - 0.1 * (y - 520), 3.5) + 1.5 * bump(x, 3) : -2 * bump(abs(x) - 62, 3.5) - 1.5 * bump(x, 3)),
    hole = (x, y, z) => (1 - hypot((z + 10) / (z > -10 ? 82 : 56), (y - 468) / 80)) * 60, jerkinE = (x, y, z) => max(352 - y, y - 652, abs(x) > 98 ? hole(x, y, z) : -30),
    // as it was painted, and only at his sides taken from a little further in: the rings and the buckles stay where they are
    half = [[380, 108], [440, 136], [480, 142], [560, 137], [600, 131], [650, 128], [700, 134], [745, 146], [790, 160]],
    art = (x, y, z) => { const v = max(y, 352), w = line(half, y), a = min(PI / 2, abs(atan2(x / w, abs(z) / 108))), q = Math.sign(x) * min(w - 3, a < 0.65 ? abs(x) : mix(max(abs(x) * 0.95, w * 0.6), w * (0.6 + 0.38 * (a - 0.65) / (PI / 2 - 0.65)), step(0.65, 0.9, a))); return z >= 0 ? { f: [C + q, v] } : { view: 'back', f: [B - q, v], b: [B - q, v] }; },
    spine = (x, y, z, a, b) => A.spine(a, b), on = (name, prims, mid, reach, cell, tris, o) => part({ name, prims, mid, reach, cell, tris, skin: spine, art, ...o });
  // the cowl: folds of it round his neck, and the rag they end in
  const folds = [[352, 82, 13, 6], [368, 93, 14, 16], [388, 101, 14, 22]].map(([y0, r, h, sag], i) => (x, y, z) => { const a = atan2(x, z), yy = y0 + sag * cos(a) - 14 * step(1, 2.6, abs(a)) + 3 * sin(a * 3 + i * 2), R = r + 2.5 * sin(a * 5 + i * 1.7); return (hypot(hypot(x * 0.95, z * (z < 0 ? 0.98 : 1.06)) - R, (y - yy) * 0.9) - h - 1.6 * sin(a * 11 + y * 0.13 + i)) * 0.7; }),
    rag = (x, y, z) => { const a = atan2(x, z), e = y - (z > 0 ? line([[-118, 418], [-70, 428], [-38, 436], [0, 458], [36, 440], [70, 424], [118, 410]], x) : line([[0, 424], [50, 408], [118, 404]], abs(x))) + 7 * fray(a, 15), d = body(x, y, z) - 10 - 2.5 * sin(a * 9 + y * 0.05); return max(d, -d - 8, e * 0.8, 356 - y); },
    cowlArt = (x, y, z) => { const v = y < 346 ? fold(y, 346, 400) : min(y, 460), w = z > 0 ? 96 : 104; return { f: [C + clamp(x, -w, w) * (z > 0 ? 1 : 0.95), v], b: [B - clamp(x, -104, 104) * 0.95, clamp(y, 330, 426)], s: [1345 + clamp(z, -88, 70), clamp(y, 330, 346)] }; };
  // the jerkin ends in a fringe over the belts
  const oval = (y) => { let i = 0; const R = [[640, 128, -76, 111], [690, 138, -86, 119], [740, 150, -98, 124], [1010, 188, -140, 152]]; while (i < R.length - 2 && y > R[i + 1][0]) i++; const t = (y - R[i][0]) / (R[i + 1][0] - R[i][0]); return R[i].map((v, k) => mix(v, R[i + 1][k], t)); },
    onOval = (up, wave) => (a, y) => { const [, w, b, f] = oval(y), k = 1 + (up + wave * sin(a * 11 + 1) * step(700, 860, y)) / w; return [sin(a) * w * k, cos(a) * (cos(a) > 0 ? f : -b) * k]; };
  const loin = (a, b) => { const q = abs(a), side = 'sk' + (a < 0 ? 'R' : 'L'), t = q < 1.1 ? step(0.35, 0.75, q) : step(PI - 0.4, PI - 0.85, q), F = hang(q < 1.1 ? 'front' : 'back')(b), S = hang(side)(b), o = {}; for (const [k, v] of Object.entries(F)) o[k] = v * (1 - t); for (const [k, v] of Object.entries(S)) o[k] = (o[k] ?? 0) + v * t; return o; };
  const hips = (x, y, z) => body(x, min(y, 750), z), sway = (y) => 0.16 * max(0, y - 745),
    round = (Y, half, up, ends) => (x, y, z) => { const d = hips(x, y, z) - up - sway(y), e = abs(y - Y(x, z)) - half; return max(d - 1.2 * step(-5, -3.5, e), -d - 7, e); };
  const P = [
    trunkMail(st, jerkin, jerkinE),
    ...matte(0.6, on('jerkin', [form((x, y, z) => plate(jerkin(x, y, z), jerkinE(x, y, z), 7, 1.5, 6))], [0, 505], 220, 3.1, 2600)),
    ...matte(1, on('cowl', [form((x, y, z) => any(...folds)(x, y, z)), form(rag)], [0, 395, 5], 135, 3.1, 1900, { skin: only('torso'), art: cowlArt })),
    ...matte(1, drape({ name: 'fringe', from: -PI, to: PI, n: 72, rows: 1, top: 641, hem: (a) => 664 + 6 * fray(a, 21), at: (a, y) => { const w = 127 + (y - 641) * 0.62; return [sin(a) * w, cos(a) * (cos(a) > 0 ? w * 0.87 : w * 0.6)]; }, skin: (a, b) => A.spine(0, b), art: (x, y, z) => (z > 0 ? { f: [C + clamp(x * 0.93, -126, 126), clamp(y, 643, 666)] } : { view: 'back', f: [B - clamp(x * 0.93, -126, 126), clamp(y, 643, 666)] }) })),
    // belts: a broad one with its buckle, and two that cross over his hips
    ...matte(0.5, on('low belts', [form(round((x) => 752 + 0.2 * x, 14, 13)), form(round((x) => 752 - 0.23 * x, 14, 19)), form((x, y, z) => { const d = hips(x, y, z) - 21; return max(d, -d - 6, abs(x - 77) - 6, abs(y - 736) - 21); })], [0, 750], 178, 3.1, 1200)),
    ...matte(0.5, on('belt', [form(round((x, z) => 693, 18.5, 14)), form((x, y, z) => { const d = hips(x, y, z) - 17; return z < 0 ? 40 : max(d, -d - 6, abs(x - 88) - 7, abs(y - 693) - 24); }), form((x, y, z) => { const d = hips(x, y, z) - 17; return z > 0 ? 40 : max(d, -d - 6, abs(abs(x) - 63) - 7, abs(y - 692) - 23); })], [0, 693], 165, 3, 900)),
    on('buckle', [form((x, y, z) => { const e = max(abs(x - 17) - 27, abs(y - 697) - 24), d = hips(x, y, z) - 23; return max(d, -d - 8, e, -e - 7); }), form((x, y, z) => { const d = hips(x, y, z) - 23; return max(d, -d - 5, abs(x - 28) - 17, abs(y - 696) - 3.4); })], [17, 697, 125], 42, 1.9, 300, { art: (x, y) => ({ f: [C + x, y] }) }),
    ...matte(0.5, on('strap', [form((x, y, z) => { const zz = line([[676, 126], [750, 144], [920, 164]], y); return max(abs(x + 56) - 13.5 + 0.95 * max(0, y - 905), abs(z - zz) - 3.5 - (y > 892 ? 1.8 : 0), 674 - y, y - 921); })], [-56, 798, 145], 128, 2.8, 220, { skin: (x, y, z, a, b) => hang('front')(b), art: (x, y) => ({ f: [C + x, y] }) })),
    // his pouch, and the splints that are left of a tasset
    ...matte(0.6, on('pouch', [form((x, y, z) => { const X = x + 174, Z = z - 24, w = line([[752, 24], [790, 30], [850, 31], [874, 25]], y), e = max(abs(X) - w, abs(y - 814) - 58, abs(Z) - w - 8); return hypot(max(0, abs(X) - w + 12), max(0, abs(y - 814) - 46), max(0, abs(Z) - w - 8 + 14)) - 12 + (e < -12 ? e + 12 : 0) - 3.5 * step(818, 812, y + 0.1 * abs(Z)); })], [-174, 814, 24], 66, 2.8, 520, { skin: (x, y, z, a, b) => hang('skR')(b), art: (x, y, z) => ({ f: [C + x, y], s: [1418 + (z - 24) * 0.74, y], b: [B - x, y] }) })),
    (() => { const at = (x, z) => atan2(z / 0.8, x), R = (y) => 164 + 0.16 * (y - 770); return on('splints', [form((x, y, z) => { const a = at(x, z), k = (a + 0.5) / 1.4, r = hypot(x, z / 0.8), c = abs((k * 4) % 1 - 0.5) * 2, low = 878 + 9 * (1 - k) - 6 * c, e = max(766 - y, y - low, -k * 200, (k - 1) * 200), row = min(abs(y - 800), abs(y - 838)); return max(abs(r - R(y)) - 3.4 + 3 * step(0.86, 0.96, c) - 2.4 * step(5, 3, row) * step(0.75, 0.9, c), e * 0.7) * 0.8; })], [140, 824, 30], 92, 2.6, 900, { skin: (x, y, z, a, b) => hang('skL')(b), art: (x, y, z) => { const k = clamp((at(x, z) + 0.5) / 1.4), l = line([[768, 562], [800, 566], [840, 574], [884, 585]], y), r = line([[768, 624], [800, 634], [840, 645], [884, 657]], y); return { f: [mix(r - 2, l + 3, k), clamp(y, 770, 884 - 14 * k)] }; } }); })(),
    // what he wears round his hips, in rags
    ...matte(1, drape({ name: 'rags', from: -PI, to: PI, n: 100, rows: 6, top: 652, hem: (a, i) => 972 - 34 * bump(abs(a) - 1.3, 0.5) + 22 * bump(a, 0.5) + 24 * bump(abs(a) - PI, 0.6) + 22 * fray(a, 13) + (i % 2 ? 5 : -5), at: onOval(0, 6), skin: loin,
      art: (x, y, z) => { const a = atan2(x / 165, z / (z > 0 ? 145 : 130)), q = abs(a); const s = x > -78 && x < -34; if (y < 748) return { tag: 3, f: [C + fold(x, 0, 52), fold(y, 800, 870)] }; if (q < 0.62) return { tag: s ? 4 : 1, f: [C + (s ? -68 - x : x), y] }; return { tag: 2, view: 'back', f: [B - Math.sign(a) * fold((PI - q) * 142, -98, 98), y < 800 ? fold(y, 800, 880) : y] }; } })),
  ];
  // the straps over his shoulders, the rings on them, and the chains between those
  const out = (p, s) => { const v = [p[0] - s * 92, p[1] - 445, p[2]], l = hypot(...v); return v.map((c) => c / l); },
    over = (s, L) => smooth(L.map(([x, y, z]) => [s * x, y, z]), 4).map((p) => [p, out(p, s)]), sArt = (x, y, z) => ({ f: [C + x, y], s: [1312 + clamp(z, -56, 84), y], b: [B - x, y] }),
    R1 = over(-1, [[76, 446, 108], [90, 425, 104], [106, 396, 90], [120, 368, 62], [127, 355, 24], [128, 353, -14], [121, 365, -58], [106, 394, -94], [86, 423, -112], [68, 448, -118]]),
    pad = (a, b) => R1.slice(a, b);
  P.push(
    ...matte(0.5, on('shoulder strap', [form(strapOn(R1, 17, 3)), form((x, y, z) => strapOn(pad(5, 16), 24, 3)(x, y, z) - 0), form(strapOn(pad(22, 34), 24, 3))], [-104, 400, 0], 128, 2.8, 1300, { skin: (x, y, z) => A.two('torso', 'shR', step(-88, -122, x) * 0.92), art: sArt })),
    ...[[66, 452, 112, 116, 392, 92], [66, 456, -118, 108, 394, -98]].map(([a, b, c, d, e, f]) => matte(0.5, on('strap end', [form(strapOn([[[a, b, c], [0.25, -0.1, Math.sign(c)]], [[(a + d) / 2, (b + e) / 2, (c + f) / 2 + Math.sign(c) * 6], [0.4, -0.3, Math.sign(c)]], [[d, e, f], [0.6, -0.6, Math.sign(c)]]], 17, 3))], [(a + d) / 2, (b + e) / 2, (c + f) / 2], 58, 2.8, 160, { skin: only('torso'), art: sArt }))[0]),
  );
  const coat = (x, y, z) => max(jerkin(x, y, z), 0), lie = (x, y, back, up) => { const s = back ? -1 : 1; for (let z = 150; z > 0; z -= 1) if (jerkin(x, y, s * z) < 0) return [x, y, s * (z + up)]; return [x, y, 0]; },
    rings = [[-80, 458, 0, 29], [69, 471, 0, 27], [-69, 473, 1, 25], [66, 472, 1, 25]].map(([x, y, back, r]) => { const c = lie(x, y, back, 9), a = lie(x + 14, y, back, 9), b = lie(x, y + 14, back, 9), u = a.map((v, i) => v - c[i]), w = b.map((v, i) => v - c[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = hypot(...n); return on('ring', [form((X, Y, Z) => { const p = [X - c[0], Y - c[1], Z - c[2]], h = p.reduce((q, v, i) => q + (v * n[i]) / l, 0); return hypot(Math.sqrt(max(0, p.reduce((q, v) => q + v * v, 0) - h * h)) - r, h) - 4.4; })], c, r + 8, 2.4, 240, { skin: only('torso'), art: iron }); });
  P.push(...rings);
  const laid = (Q, back, lift) => { const F = smooth(Q, 6).map(([x, y]) => lie(x, y, back, lift(x))); return F.map((p, i) => (i && i < F.length - 1 ? [p[0], p[1], back ? min(p[2], (F[i - 1][2] + F[i + 1][2]) / 2) : max(p[2], (F[i - 1][2] + F[i + 1][2]) / 2)] : p)); },
    // round his side, close to the leather
    beside = (s, y, z) => { for (let x = 170; x > 60; x -= 0.5) if (jerkin(s * x, y, z) < 0) return [s * (x + 6), y, z]; return [s * 130, y, z]; },
    flank = (s, y) => [[y, 52], [y + 2, 26], [y + 2, 0], [y + 2, -26], [y + 1, -52]].map(([v, z]) => beside(s, v, z)),
    low = (x) => 6, high = (x) => 6 + 9 * bump(x - 5, 26);
  P.push(chain('chains', [
    [[...laid([[-62, 482], [-31, 506], [6, 540], [48, 572], [88, 597], [122, 614]], 0, high), ...flank(1, 622), ...laid([[-122, 0], [-84, 0], [-42, 0], [0, 0], [30, 0], [50, 0]].map(([x], i) => [-x, [617, 602, 570, 537, 510, 494][i]]), 1, high)]],
    [[...laid([[50, 490], [32, 505], [-2, 535], [-41, 570], [-82, 598], [-122, 616]], 0, low), ...flank(-1, 622), ...laid([[-122, 617], [-90, 604], [-44, 572], [0, 537], [28, 512], [48, 498]], 1, low)]],
  ], (x) => ({ ...A.two('torso', 'hips', 0.12) }), { pitch: 16.5, thick: 0.185, around: 6, sides: 3, wide: 0.58 }));

  /* his right shoulder: a cap of stitched hide, and a cuff under it */
  const arm = (f, name, l, reach, cell, tris, o) => { const s = -1, F = A.armF(s); return { ...part({ name, mid: [0, 0], reach, cell, tris, skin: () => 0, prims: [{ ...form(() => 0), dist: (x, y, z) => { const [u, v, w] = inFrame(F, s, x, y, z); return f(-v / K, u / K, w / K) * K; } }] }), center: A.mid(s, l * K), skin: (x, y, z) => A.two('shR', 'uaR', step(0.02, 0.17, A.along(s)(x, y, z))), art: (a, b, e) => { const [u, v, z] = inFrame(F, s, a, b, e).map((q) => q / K), h = -v, y = max(390, SHY + 0.959 * h - 0.282 * u), fx = 156 + 0.282 * h + 0.959 * u; return { f: [C - fx, max(396, y)], s: [1310 + z, max(394, SHY + 0.975 * h)], b: [B + fx, max(400, y)] }; }, ...o }; };
  const wideAt = (l) => line([[-30, 64], [20, 66], [80, 70]], l), hide = (l, u, z) => (l < 0 ? hypot(l * 0.96, u, z * 0.95) : hypot(u, z * 0.95)) - wideAt(l) - 1.6 * sin(z * 0.09 + l * 0.05), hideE = (l, u, z) => max(l - 71 - 5 * fray(atan2(z, u), 8) - 7 * bump(z - 50, 14), line([[-70, -80], [-25, -60], [15, -24], [80, -10]], l) - u + 3 * sin(l * 0.3));
  P.push(
    ...matte(1, arm((l, u, z) => { const d = hide(l, u, z); return max(d - 2.5 * bump(z + 2, 3) * step(-45, -20, l), -d - 9, hideE(l, u, z)) * 0.85; }, 'hide', 8, 98, 2.8, 1100)),
    ...matte(0.9, arm((l, u, z) => { const d = hypot(u, z * 0.97) - 58 - 0.07 * (l - 60), e = max(60 - l, l - 122 - 0.05 * abs(z), -8 - u); return plate(d, e, 5, 1.8, 5) * 0.9; }, 'cuff', 92, 74, 2.8, 460)),
    ...matte(0.5, arm((l, u, z) => max(abs(l - 104) - 9, abs(hypot(u, z) - 52) - 4, u - 10), 'cuff strap', 104, 60, 3, 150)),
    // and his left: steel, dented, with spikes, and three lames
    ...(() => { const GY = [[340, 185], [400, 360], [425, 410], [480, 500], [550, 640]], G = (z, y) => ({ sv: 'guard', s: [2385 - 1.7 * z, line(GY, y)] }); return shoulder(st, 1, {
      dome: [-6, 452, 0, 84, 106, 82], side: 0, rim: [[0, 414], [0.5, 424], [0.95, 448], [1.25, 460], [1.62, 456], [2.2, 444], [2.8, 428], [3.2, 426]], wide: 9,
      guard: (u, y, z) => u - line([[300, -28], [350, -38], [395, -52], [430, -66]], y) + 0.0028 * z * z, guardE: (y, z) => max((hypot(z / 88, (y - 416) / 104) - 1) * 88, y - 430, -46 - z),
      face: (x, y, z) => ({ f: [C + x, y], ...G(z, y), b: [B - x, y] }),
      lames: armLames(st, { up: [156, SHY, 0.282, 0.959], side: 0, ends: [26, 56, 91, 127], art: (s, l, u, z, fx, y) => ({ f: [C + fx, y], ...G(z, y), b: [B - fx, y] }) }),
    }); })(),
    thorns(st, 'spikes', () => A.two('shL', 'uaL', 0.06), (t, u) => ({ view: 'guard', f: [mix(2482, 2448, t) + 15 * u * t, mix(166, 246, t)] }), [[[176, 366, 0], [193, 318, 0], 12], [[214, 396, 0], [252, 362, 0], 12], [[170, 384, 58], [180, 368, 88], 13], [[170, 384, -58], [180, 368, -88], 13]], 340),
  );
  return P;
}

/* ==================== GLOVES ==================== */
// the arm the painter left free of chains does for both; the chains on his left are chains
function gloves() {
  const P = [], fr = [234, 607, -0.275, 0.961], sd = [1305, 607, 0.37, 0.929], bk = [2020, 607, -0.3, 0.954], at = ([x, y, d, e], l, u) => [x + d * l - e * u, y + e * l + d * u],
    F = (l, u) => at(fr, l, u), S = (l, z) => at(sd, l, -z), Bk = (l, u) => { const [x, y] = at(bk, l, u); return [2 * B - x, y]; };
  const tubeR = (L) => line([[30, 50], [60, 50], [70, 46], [110, 41], [165, 35], [186, 36]], L), tube = (L, u, z) => max(hypot(u, z) - tubeR(L) - 1.2 * sin(L * 0.22 + 0.6 * sin(atan2(z, u) * 2)), 44 - L, L - 188),
    guardR = (L) => line([[6, 60], [30, 60], [66, 57], [120, 50], [165, 43], [192, 49]], L),
    strap = (l) => (L, u, z) => max(abs(hypot(u, z) - tubeR(L) - 2) - 3.6, abs(L - l + 0.05 * u) - 8),
    guard = (L, u, z) => { const e = max(line([[0, 5], [30, 30], [54, 58]], abs(z)) - L, L - 191 + 0.25 * abs(z), z - line([[20, 46], [60, 52], [114, 44], [173, 40], [190, 44]], L), line([[20, -46], [60, -52], [118, -42], [173, -38], [190, -42]], L) - z, 2 - u), d = hypot(u, 0.88 * z) - guardR(L) - 3 * max(0, 1 - abs(z) / 13); return plate(d * 0.95, e, 5, 2.2, 6); };
  for (const s of S2) {
    const arm = armPart(s), under = (l, u) => { const L = clamp(l, 76, 168), t = clamp((u + 44) / 88); return { f: F(L, mix(-line([[70, 46], [110, 38], [186, 30]], L), -8, t)), bv: 'back', b: Bk(L, mix(-line([[70, 44], [110, 36], [186, 26]], L), -8, t)) }; },
      cuff = (L, u, z) => { const a = atan2(z, u), d = hypot(u, z) - 52 - 0.12 * (L - 40) - 1.5 * sin(a * 7), e = max(36 - L, L - 66 - 7 * fray(a, 9)); return max(d, -d - 6, e) * 0.85; };
    P.push(
      mailArm(st, s, 52), ...matte(0.3, ...hand(s, {
        back: (h, v) => { const w = line([[0, 66], [0.45, 86], [1, 74]], h); return [line([[0, 498], [0.45, 360], [1, 205]], h) + 0.87 * w * v, line([[0, 1116], [0.45, 1160], [1, 1385]], h) + 0.49 * w * v]; },
        thumb: (h, v) => [line([[0, 548], [0.5, 512], [1, 448]], h) + v * 20, line([[0, 1240], [0.5, 1325], [1, 1412]], h) + v * 13],
      })),
      ...matte(1, arm('sleeve', [cuff], 52, 78, 2.8, 480, (L, u, z) => { const a = clamp(u, -46, 0); return { f: [clamp(F(50, a)[0], 226, 268), clamp(622 + (L - 36) * 1.3, 636, 676)], bv: 'back', b: [2 * B - clamp(at(bk, 50, a)[0], 1998, 2046), clamp(640 + (L - 36) * 0.9, 650, 676)] }; })),
      ...matte(0.6, arm('vambrace', [tube, strap(84), strap(146)], 114, 90, 2.9, 620, under)),
      arm('guard', [guard], 98, 114, 2.5, 900, (L, u, z) => ({ f: F(max(L, 8), max(u, 24)), sv: 'side', s: S(min(L, 189 - 0.3 * abs(z)), z * 0.94), b: Bk(max(L, 8), max(u, 24)) })),
    );
  }
  const Fa = A.armF(1), on = (L, a, r) => { const u = cos(a) * r, z = sin(a) * r, l = 0.315 + L * K; return [0, 1, 2].map((k) => (Fa.o[k] - Fa.y[k] * l) / K + Fa.x[k] * u + Fa.z[k] * z).map((v, k) => (k === 1 ? py(v * K) : v)); },
    loop = (L, tilt, k) => Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * 2 * PI, l = L + tilt * cos(a + k), g = abs(a > PI ? a - 2 * PI : a) < 0.95; return on(l, a, (g ? guardR(l) + 3 : tubeR(l) + 6) + 4); }),
    end = on(150, PI - 0.5, 47), skin = (x, y, z, a, b, c) => A.armSkin(1)(a, b, c);
  P.push(chain('chains', [[loop(82, 7, 0.6), true], [loop(140, -9, 0.2), true]], skin, { pitch: 14, thick: 0.19, around: 6, sides: 3, wide: 0.58 }),
    chain('chain end', [[[end, [end[0] - 2, end[1] + 30, end[2] + 2], [end[0] - 3, end[1] + 92, end[2] + 3]]]], () => A.armSkin(1)(...A.mid(1, 0.315 + 150 * K)), { pitch: 14, thick: 0.19, around: 6, sides: 3, wide: 0.58 }));
  return P;
}

/* ==================== BOOTS ==================== */
function boots() {
  const RIDGE = [[880, 112], [960, 116], [1060, 127], [1186, 138], [1300, 144], [1350, 148], [1400, 158], [1455, 176]], OUTER = [[880, 155], [960, 158], [1030, 162], [1060, 175], [1120, 180], [1200, 179], [1250, 175], [1300, 172], [1350, 181], [1375, 180], [1400, 194], [1455, 216]], INNER = [[880, 70], [960, 76], [1030, 80], [1100, 77], [1150, 80], [1200, 77], [1250, 84], [1300, 93], [1350, 99], [1400, 104], [1455, 107]],
    BO = [[1000, 154], [1050, 161], [1100, 168], [1150, 176], [1200, 179], [1250, 173], [1300, 167], [1345, 174], [1400, 177], [1455, 177]], BI = [[1000, 44], [1050, 46], [1100, 47], [1150, 52], [1200, 60], [1250, 68], [1300, 83], [1345, 88], [1400, 97], [1455, 99]],
    WIDE = [[880, 80], [960, 72], [1040, 66], [1100, 60], [1160, 57], [1210, 53], [1260, 47], [1300, 43], [1350, 46], [1390, 46], [1465, 43]], SD = [[900, 1352], [1040, 1350], [1100, 1344], [1150, 1334], [1200, 1321], [1300, 1310], [1350, 1306], [1465, 1306]], P = [mailLegs(st, 0.095, 0.062)];
  for (const s of S2) {
    const n = RL(s), Q = (x) => s * x - 72.4, leg = (f) => form((x, y, z) => f(Q(x), y, z)),
      legArt = (x, y0, z) => { const y = y0 < 966 ? fold(y0, 966, 1028) : y0, yb = y0 < 1052 ? fold(y0, 1052, 1080) : y0, t = clamp(Q(x) / line(WIDE, y0), -1, 1); return { f: [C + s * mix(line(RIDGE, y), line(t > 0 ? OUTER : INNER, y) - 2 * Math.sign(t), abs(t)), y], s: [line(SD, y) + z, y], b: [B - s * mix(line(BI, yb) + 2, line(BO, yb) - 2, (t + 1) / 2), yb] }; },
      on = (name, bone, prims, mid, reach, cell, tris, o) => part({ name, prims: prims.map(leg), mid: [s * (72 + mid[0]), mid[1], mid[2]], reach, cell, tris, skin: typeof bone === 'string' ? only(bone + n) : bone, art: legArt, ...o }),
      ankle = (x, y) => A.two('sn' + n, 'ft' + n, step(1384, 1422, y));
    const trouser = (q, y, z) => { const a = atan2(q, z), r = line([[868, 82], [930, 75], [966, 69], [1012, 66], [1040, 68], [1072, 60], [1110, 53], [1140, 55], [1175, 52]], y); return (hypot(q, z - line([[870, 6], [1060, 2], [1170, -8]], y)) - r - 2.2 * sin(y * 0.16 + 1.2 * sin(a * 2) + a) * step(1000, 1030, y) - 3 * step(1012, 1009, y) * step(964, 967, y) - 1.4 * sin(y * 0.36 + q * 0.03) * step(1012, 1009, y) * step(966, 972, y)) * 0.9; };
    const calf0 = loft([[1120, 0, 51, -58, 44], [1160, 0, 54, -66, 46], [1185, 0, 54, -69, 46], [1210, 0, 51, -67, 45], [1250, 0, 46, -59, 43], [1290, 0, 41, -50, 39], [1320, 0, 39, -45, 38], [1345, 0, 41, -47, 41], [1375, 0, 47, -54, 52]], { soft: 6 }),
      calf = (q, y, z) => calf0(q, y, z) - 4 * max(0, 1 - abs(q) / 11) * step(0, 14, z) - 2.4 * step(-20, -16, z), shin = (q, y, z) => max(1152 + 0.1 * abs(q) - y, y - line([[-60, 1384], [-20, 1394], [0, 1384], [22, 1366], [52, 1362]], z) - 0.22 * abs(q)),
      vee = (y0, k) => (q, y, z) => max(y - y0 + k * hypot(q, 0.5 * max(0, 30 - z)), 1140 - y, -z - 14), buckle = (y0) => (q, y, z) => { const d = calf(q, y, z) - 3.4; return max(d, -d - 6, abs(y - y0 - 0.04 * q) - 8.5, z + 8); };
    const cop = (q, y, z) => max(ball(0, 1106, 24, 62, 62, 60)(q, y, z), (abs(q) * 0.34 + z - 86 + 0.25 * abs(y - 1106)) * 0.9), wing = (q, y, z) => { const e = min(hypot(y - 1070, z + 34) - 26, hypot(y - 1118, z + 40) - 26, max(abs(y - 1094) - 20, abs(z + 6) - 32)), d = abs(q - 60 - 0.2 * max(0, -10 - z)) - 2.6; return max(d - 1.8 * step(-6, -3.5, e), e * 0.9); };
    const shoe = (q, y, z) => { const a = capsule([0, 1390, -9], [0, 1424, -10], 40, 43)(q, y, z), b = capsule([0, 1425, -14], [0, 1434, 70], 41, 37)(q, y, z), c = capsule([2, 1434, 70], [4, 1444, 132], 37, 25)(q, y, z); return melt(melt(a, b, 16), c, 14); },
      foot = (q, y, z) => { const w = (z - 34 - 0.35 * abs(q)) / 25; return max(shoe(q, y, z) + (w > 0 && w < 3 ? 4 * (w - Math.floor(w)) - 1.6 : 0) - 3 * step(1455, 1457, y), y - 1466.5); };
    P.push(
      ...matte(1, on('trousers', (x, y) => A.two('th' + n, 'sn' + n, step(1070, 1122, y)), [(q, y, z) => max(trouser(q, y, z), 866 - y, y - 1172)], [0, 1020, 0], 158, 3.6, 850)),
      ...matte(0.5, on('knee strap', 'sn', [(q, y, z) => { const d = hypot(q, z) - 58; return max(abs(d) - 3, abs(y - 1095) - 8.5, z + 6); }], [0, 1095, -25], 66, 3, 130)),
      on('cop', 'sn', [
        (q, y, z) => plate(cop(q, y, z), max(1052 - y, y - 1160 + 0.45 * abs(q), -12 - z), 8, 0, 6),
        (q, y, z) => { const a = abs(q) + 0.4 * max(0, 24 - z); return plate(cop(q, max(y, 1062), z) - 5, max(1038 + 0.42 * a - y, y - 1066 - 0.42 * a, -8 - z), 5, 1.8, 5); },
        wing, ball(63, 1092, -4, 6, 6, 6)], [0, 1100, 10], 96, 2.5, 1050),
      on('knee lame', 'sn', [(q, y, z) => plate(calf(q, y, z) - 11 - 6 * step(1150, 1192, y), max(vee(1194, 0.55)(q, y, z), 1146 - 0.1 * abs(q) - y), 6)], [0, 1165, 20], 74, 2.6, 420),
      on('greave', ankle, [(q, y, z) => { const e = shin(q, y, z), d = calf(q, y, z); return plate(d, e, 6, 2, 5); }, buckle(1206), buckle(1330)], [0, 1262, -8], 132, 2.9, 1050),
      ...matte(0.3, on('foot', ankle, [foot], [0, 1425, 45], 122, 2.9, 1000, { art: (x, y, z) => { const v = z < -10 ? y : line([[-10, 1390], [30, 1404], [100, 1436], [160, 1460]], z), a = legArt(x, z < -10 ? y : mix(v, y, 0.4), z); return { ...a, s: [1306 + z * 1.02, y] }; } })),
      ...matte(1, { ...drape({ name: 'fray', from: 0.75, to: 2 * PI - 0.75, n: 40, rows: 2, top: 1134, hem: (a, i) => 1172 + 9 * fray(a, 9, s) + (i % 2 ? 4 : -4), at: (a, y) => { const r = 53 + 0.42 * (y - 1134); return [s * 72.4 + sin(a) * r, cos(a) * (r + 8) - 6]; }, skin: only('sn' + n), art: (x, y, z) => { const v = clamp(y, 1143, 1180); return { view: 'back', f: [B - s * clamp(mix(56, 174, (Q(x) / 66 + 1) / 2), 58, 172), v] }; } }) }),
    );
  }
  return P;
}

fit(import.meta.url, 'pit', { helm0: { main: helm() }, chest0: { main: chest() }, gloves0: { main: gloves() }, boots0: { main: boots() } }, { steel: 0.45, soft: { guard: 0.75 } });
