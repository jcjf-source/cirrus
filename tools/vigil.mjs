// The Vigil of the Long Night: a lowered visor and a chest of night-dark plate and weave. Nobody painted a turnaround of it, so this is drawn after the two
// icons it goes by, the Dusk Visor and the Nightweave Plate (concept-art/items/sheet_02_armor_and_trinkets.png), and the painting is laid onto the sculpture,
// not the other way round:
//   node tools/vigil.mjs bake      sculpts it (or bake helm5, one piece of it), and looks at it from each side: what every pixel is made of, which way it faces, how deep in a corner it lies
//   python tools/skin_vigil.py     paints those pictures
//   node tools/vigil.mjs           lays them on and writes js/mesh/vigil.js
// Written in pixels like tools/condemned.mjs, whose build it shares: X from the middle of him, y down the page, Z towards the viewer. u is X counted outwards.
import fs from 'fs';
import { execFile } from 'child_process';
import { fileURLToPath } from 'url';
import { isMainThread } from 'worker_threads';
import { forge, finish, sculptField, save, Raw, loft, outline, capsule, ball, line, clamp, step, bump, mix, max, min, abs, hypot, sin, cos, atan2, PI } from './gear.mjs';
import { eval1, cap, place } from './sculpt.mjs';
import * as A from './armour.mjs';

const K = 0.001631, py = (y) => 1462.5 - (y + 0.049) / K, my = (p) => (1462.5 - p) * K - 0.049, S2 = [-1, 1], RL = A.R_L, sqrt = Math.sqrt, sign = Math.sign, fl = Math.floor;
const form = (f, o) => sculptField((x, y, z) => f(x / K, py(y), z / K) * K, o);
const any = (...f) => (x, y, z) => min(...f.map((g) => g(x, y, z)));
const only = (b) => { const k = Object.keys(A.only(b)())[0]; return () => ({ [k]: 1 }); };
// what things are made of, for the painter
export const STEEL = 0, TRIM = 1, PEARL = 2, CLOTH = 3, MAIL = 4, DARK = 5, SASH = 6;
// the pictures: which parts, from where, the piece of the page [left, top, right, bottom], and how large. Things there are two of are looked at once
const FINE = +(process.env.FINE ?? 1); // looked at this much closer than it is painted, so that borders come out smooth
export const VIEWS = {
  helmF: ['helm', 'front', [-92, 136, 92, 376], 1.35],
  helmS: ['helm', 'side', [-122, 136, 116, 376], 1.35],
  helmB: ['helm', 'back', [-92, 136, 92, 346], 1.35],
  crest: ['crest', 'front', [-58, 62, 58, 190], 1.35],
  torsoF: ['torso', 'front', [-158, 296, 158, 752], 1.12],
  torsoS: ['torso', 'side', [-112, 296, 136, 752], 0.95],
  torsoB: ['torso', 'back', [-158, 296, 158, 752], 0.95],
  armF: ['arm', 'front', [78, 286, 292, 600], 1.12],
  armS: ['arm', 'side', [-118, 286, 112, 600], 1.12],
  armB: ['arm', 'back', [78, 286, 292, 600], 0.95],
  hipF: ['hip', 'front', [44, 684, 214, 922], 1],
  hipS: ['hip', 'side', [-132, 684, 142, 922], 1],
  hipB: ['hip', 'back', [44, 684, 214, 922], 0.9],
  hang: ['hang', 'front', [-74, 640, 104, 984], 1],
  moon: ['moon', 'front', [-34, -34, 102, 34], 1.35],
};
const part = ({ mid: [x, y, z = 0], reach, cell = 3, skin, ...o }) => ({
  cell: cell * K, span: (reach + 5 * cell) * K, center: [x * K, my(y), z * K], slack: 4 * cell * K, tris: 400, ...o, skin: (a, b, c) => skin(a / K, py(b), c / K, a, b, c) });
// where each group's places lie in its pictures
const ART = {
  helm: (x, y, z) => ({ view: 'helmF', f: [x, y], sv: 'helmS', s: [z, y], bv: 'helmB', b: [x, y] }),
  torso: (x, y, z) => ({ view: 'torsoF', f: [x, y], sv: 'torsoS', s: [z, y], bv: 'torsoB', b: [x, y] }),
  arm: (x, y, z) => ({ view: 'armF', f: [abs(x), y], sv: 'armS', s: [z, y], bv: 'armB', b: [abs(x), y] }),
  hip: (x, y, z) => ({ view: 'hipF', f: [abs(x), y], sv: 'hipS', s: [z, y], bv: 'hipB', b: [abs(x), y] }),
  hang: (x, y) => ({ view: 'hang', f: [x, y] }),
  crest: (x, y) => ({ view: 'crest', f: [x, y] }),
};
// a sheet th thick under the surface d, where e is negative, with a border rim higher and wide broad. The border is silver
const sheet = (d, e, th = 5, rim = 2, wide = 7) => (x, y, z) => { const E = e(x, y, z), D = d(x, y, z); return max(D - rim * step(-wide - 1.5, -wide + 1, E), -D - th, E * 0.8); };
const edged = (e, wide = 7, m = STEEL) => (x, y, z) => (e(x, y, z) > -wide ? TRIM : m);

/* ==================== HELM ==================== */
const dome0 = loft([[143, 0, 5, -6, 14], [148, 0, 27, -30, 26], [156, 0, 41, -47, 39], [170, 0, 54, -62, 53], [185, 0, 62, -72, 62], [205, 0, 68, -80, 70], [230, 0, 70, -84, 74], [255, 0, 69, -83, 74], [275, 0, 67, -79, 74], [290, 0, 67, -79, 74], [340, 0, 67, -79, 74]], { soft: 4 });
const PLAN = [[0, 106], [20, 90], [38, 73], [54, 54], [69, 28], [76, -2], [77, -40]], arcOf = (() => { const L = [0]; for (let i = 1; i < PLAN.length; i++) L.push(L[i - 1] + hypot(PLAN[i][0] - PLAN[i - 1][0], PLAN[i][1] - PLAN[i - 1][1])); return (q) => line(PLAN.map((p, i) => [p[0], L[i]]), q); })();
function helm() {
  const skin = only('head'), on = (name, prims, mid, reach, cell, tris, o) => part({ name, group: 'helm', prims, mid, reach, cell, tris, skin, ...o });
  // the crown: bands that run from the brow to the nape and overlap outwards, and a comb along the top
  const band = (x) => { const t = clamp(abs(x) / 70) * 3.4; return [fl(t), t - fl(t)]; },
    skull = (x, y, z) => { const [i, f] = band(x); return dome0(x, y, z) - 3.4 * (1 - f) * step(1, 0.86, f) * step(262, 236, y) * (i < 3 ? 1 : 0) + (y > 236 ? 0 : 0); },
    comb = (() => { const P = [[0, 176, 60], [0, 154, 42], [0, 141, 12], [0, 142, -18], [0, 156, -46], [0, 184, -72], [0, 220, -84], [0, 250, -84]], R = [3, 5, 6, 6.4, 6, 5, 4, 2]; return any(...P.slice(1).map((p, i) => capsule(P[i], p, R[i], R[i + 1]))); })(),
    under = (x, y, z) => y - line([[-97, 284], [-40, 288], [-26, 292], [-14, 290], [20, 308], [60, 316]], z), face = (x, y, z) => min(z - 26, y - 222);
  // the visor: a prow, bent along a line seen from above, that leans out to the eyes and back in to the chin
  const kq = (y) => mix(1, 0.85, step(252, 335, y)), lean = (y) => (y < 252 ? (y - 252) * 0.34 : -max(0, y - 262) * 0.24),
    arch = (x, y, z) => { const q = abs(x) / kq(y), w = z - lean(y); let d = 1e9; for (let i = 1; i < PLAN.length; i++) { const [ax, az] = PLAN[i - 1], [bx, bz] = PLAN[i], ex = bx - ax, ez = bz - az, t = clamp(((q - ax) * ex + (w - az) * ez) / (ex * ex + ez * ez)); d = min(d, hypot(q - ax - ex * t, w - az - ez * t)); } return (q > 77 || w > line(PLAN, q) ? d : -d) * 0.95; };
  const top = [[0, 146], [6, 158], [14, 173], [27, 187], [44, 197], [62, 205], [77, 219]], low = [[0, 252], [18, 243], [40, 235], [60, 237], [70, 246], [77, 258]],
    pivot = (y, z) => min(-10 - z, hypot(z + 10, y - 238) - 21),
    browE = (x, y, z) => { const q = abs(x); return max(line(top, q) - y, y - line(low, q), pivot(y, z)); };
  // what he looks out through, and what he breathes through: three slits a side
  const lid = [[0, 263], [18, 254], [40, 246], [60, 248], [70, 256], [77, 266]], chin = [[0, 370], [18, 355], [40, 334], [56, 318], [70, 306], [78, 300]],
    slit = (x, y) => { let d = 1e9; for (const [c, t, b] of [[18, 291, 338], [32, 288, 326], [46, 285, 311]]) d = min(d, max(abs(abs(x) - c) - 3 * clamp((b + 1 - y) / 14, 0.15, 1), t - y, y - b)); return d; },
    maskE = (x, y, z) => { const q = abs(x); return max(line(lid, q) - y, y - line(chin, q), pivot(y, z), line([[250, -30], [270, -8], [290, 6], [330, 14]], y) - z); },
    mask = (x, y, z) => { const e = maskE(x, y, z), q = abs(x), d = arch(x, y, z) - 1.2 - 3.4 * step(12, 3, y - line(lid, q)) - 1.6 * bump(x, 4); return max(d - 1.6 * step(-7, -4.5, e), -d - 5, e * 0.7); };
  const brow = (x, y, z) => { const e = browE(x, y, z), d = arch(x, y, z) - 5; return max(d - 1.8 * step(-7.5, -5, e) - 3 * bump(x, 4.5), -d - 7, e * 0.7); };
  // three lames down the back of his neck, each standing out under the last, and coming to a point
  const tailY = [[262, 291], [284, 311], [303, 331]], tailD = (i, x, y, z) => dome0(x, min(y, 285), z) - 2.5 - 4.2 * i - (6 + 5 * i) * clamp((y - tailY[i][0]) / 27) ** 1.6,
    tailE = (i) => (x, y, z) => max(y - tailY[i][1] - 7 * max(0, 1 - abs(x) / 34) + 0.1 * max(0, z + 40), tailY[i][0] - y, z - [6, -8, -20][i]),
    tailMat = (x, y, z) => { for (let i = 2; i >= 0; i--) if (tailD(i, x, y, z) > -2.5 && tailE(i)(x, y, z) < 1) return tailE(i)(x, y, z) > -5.5 && y > tailY[i][0] + 9 ? TRIM : STEEL; return STEEL; };
  // the moon he keeps watch by, standing on his brow, with a star between its horns
  const Z0 = 84, moonD = (x, y) => max(hypot(x, y - 116) - 52, 45.5 - hypot(x, y - 104.5)), moonZ = (x, y) => Z0 + 0.3 * (y - 150) - 0.004 * x * x,
    crest = (x, y, z) => { const e = moonD(x, y), w = z - moonZ(x, y); return max(e * 0.92, abs(w) - mix(1, 5, clamp(-e / 9))) * 0.8; },
    star = (x, y, z, cx, cy, cz, R, th) => { const X = x - cx, Y = y - cy, a = atan2(X, -Y), r = hypot(X, Y), k = abs(((a / (PI / 4)) % 1 + 1.5) % 1 - 0.5) * 2, big = abs(((a / (PI / 2)) % 1 + 1.5) % 1 - 0.5) * 2, out = max(R * 0.2 / (0.2 + 1.6 * big), R * 0.62 * 0.25 / (0.25 + 1.7 * abs(1 - big) + 0 * k)); return max(r - out, abs(z - cz) - th * (1 - clamp(r / out) * 0.86)) * 0.5; };
  const browUV = (x, y) => [sign(x) * arcOf(min(77, abs(x) / kq(y))), y];
  return [
    on('dark', [form(ball(0, 258, 8, 62, 74, 62), { color: 0x000000 })], [0, 262, 8], 84, 6, 110, { group: null }),
    on('skull', [form((x, y, z) => max(skull(x, y, z), -dome0(x, y, z) - 5, under(x, y, z) * 0.8, face(x, y, z), 143 - y)), form(comb)], [0, 215, -8], 112, 2.5, 1500, { mat: (x, y, z) => (comb(x, y, z) < 1.2 ? TRIM : STEEL), e: (x, y) => -8 * (1 - band(x)[1]), uv: (x, y, z) => [atan2(x, z + 8) * 72, y], plane: 'crown' }),
    on('brow', [form(brow)], [0, 205, 45], 98, 2.2, 900, { mat: edged(browE, 6), e: browE, uv: browUV, plane: 'brow' }),
    on('mask', [form(mask)], [0, 305, 45], 105, 2.4, 760, { mat: (x, y, z) => (z > 0 && slit(x, y) < 1.1 ? (slit(x, y) < 0 ? DARK : TRIM) : maskE(x, y, z) > -6 ? TRIM : STEEL), e: maskE, uv: browUV, plane: 'mask' }),
    on('pivots', [form((x, y, z) => { const r = hypot(y - 238, z + 10), d = abs(x) - 86; return max(abs(d) - 4.5 + r * 0.16, r - 13); })], [0, 238, -10], 98, 2.2, 160, { mat: (x, y, z) => (hypot(y - 238, z + 10) > 9 ? TRIM : STEEL), uv: (x, y, z) => [z + 10, y - 238], plane: 'pivot' }),
    on('tail', [0, 1, 2].map((i) => form((x, y, z) => { const e = tailE(i)(x, y, z), d = tailD(i, x, y, z); return max(d - 1.6 * step(-6.5, -4, e), -d - 4.5, e * 0.8); })), [0, 298, -45], 100, 2.6, 900, { mat: tailMat, e: (x, y, z) => min(...[0, 1, 2].map((i) => abs(tailE(i)(x, y, z)))) * -1, uv: (x, y, z) => [atan2(x, -z) * 80, y], plane: 'tail' }),
    on('crest', [form(crest), form((x, y, z) => star(x, y, z, 0, 112, moonZ(0, 112) + 1, 31, 6)), form(any(capsule([0, 124, moonZ(0, 124)], [0, 156, moonZ(0, 156)], 2.2, 3.4), capsule([0, 160, moonZ(0, 160)], [0, 182, moonZ(0, 182) - 3], 6, 3)))], [0, 122, 78], 64, 1.35, 1000, { group: 'crest', mat: (x, y, z) => (crest(x, y, z) < 1 && y < 164 - 0.02 * x * x + 40 * step(6, 10, abs(x)) ? PEARL : TRIM), e: (x, y, z) => (crest(x, y, z) < 1 ? moonD(x, y) : -20), uv: (x, y) => [x, y], plane: 'crest' }),
  ];
}

/* ==================== CHEST ==================== */
const trunk = [[340, 0, 80, -52, 56], [370, 0, 105, -68, 78], [400, 0, 125, -80, 94], [440, 0, 141, -87, 103], [480, 0, 147, -88, 107], [520, 0, 147, -85, 107], [560, 0, 142, -79, 104], [600, 0, 134, -72, 98], [640, 0, 129, -66, 93], [690, 0, 134, -72, 99], [745, 0, 150, -88, 114]],
  body = loft(trunk, { soft: 9 }),
  keel = (x, y, z) => 5 * max(0, 1 - abs(x) / 15) * step(0, 20, z) * step(660, 640, y),
  breast = (x, y, z) => body(x, y, z) - keel(x, y, z),
  hole = (x, y, z) => (1 - hypot((z + 20) / (z > -20 ? 95 : 48), (y - 465) / 83)) * 60,
  breastE = (x, y, z) => max(348 - y, y - 660, abs(x) > 96 ? hole(x, y, z) : -30),
  // round him, as if unrolled: from the middle of his front, or from the middle of his back
  round = (x, y, z) => [(z > 0 ? atan2(x / 142, z / 104) : atan2(x / 142, -z / 86)) * 120, y];
const spine = (x, y, z, a, b) => A.spine(a, b);
// a shoulder: u outwards from the joint
const domeD = (u, y, z) => ball(-4, 452, 0, 96, 118, 84)(u, y, z + 6),
  // from the side of him round to the front and the back of him: how far down it comes. It dips to a point outside, and before the armpit
  rimY = [[0, 476], [0.3, 463], [0.75, 455], [1.15, 466], [1.45, 484], [1.62, 486], [2, 472], [2.5, 440], [2.9, 415], [3.2, 412]],
  guardU = (u, y, z) => u - line([[288, -26], [300, -28], [350, -33], [395, -41], [420, -53]], y) + 0.0026 * (z + 6) ** 2,
  angle = (u, z) => atan2(z + 6, u + 4),
  domeE = (u, y, z) => max(y - line(rimY, abs(angle(u, z))), -guardU(u, y, z));
// what hangs from the belt: held to the waist at the top, on a bone of its own further down
const hang = (bone) => (b) => (b > A.HP + 0.07 ? A.spine(0, b) : A.two('hips', bone, step(0, -0.11, b - A.HP)));
function chest() {
  const on = (name, prims, mid, reach, cell, tris, o) => part({ name, group: 'torso', prims, mid, reach, cell, tris, skin: spine, ...o }), M = A.MAIL;
  const collarR = [[290, 82], [304, 77], [322, 73], [335, 75], [350, 86], [370, 108], [395, 130], [440, 152]],
    neckD = (x, y, z) => (hypot(x, (z + 4) * 1.02) - line(collarR, y)) * 0.7,
    lowF = [[0, 452], [16, 436], [40, 424], [74, 410], [97, 390], [104, 362]],
    // a collar that stands up round his chin and opens in front
    collarE = (x, y, z) => (z > 0 ? max(y - line([[0, 387], [30, 381], [66, 371], [82, 356], [104, 350]], abs(x)) - 4, line([[0, 372], [8, 348], [17, 328], [34, 316], [62, 304], [80, 300]], abs(x)) - y) : max(y - 372, 300 - y)),
    plateD = (x, y, z) => min(body(x, y, z) - 8, 60), plateE = (x, y, z) => max(y - line(lowF, abs(x)), 352 - y, -z), backE = (x, y, z) => max(y - line([[0, 424], [30, 404], [105, 378], [140, 376]], abs(x)), 352 - y, z), bothE = (x, y, z) => min(plateE(x, y, z), backE(x, y, z)),
    ringE = (x, y, z) => { const r = neckD(x, y, z); return r; };
  // over his belly another plate, fluted like a fan, that comes up to a point under the shield
  const bellyE = (x, y, z) => max(line([[0, 543], [14, 562], [40, 580], [80, 592], [128, 588], [150, 584]], abs(x)) - y, y - 684, -z - 8),
    fan = (x, y) => { const a = atan2(x, 760 - y) * 11.5, f = a - fl(a); return 3 * sqrt(max(0, 1 - (2 * f - 1) ** 2)) * step(4, 16, y - line([[0, 552], [14, 571], [40, 589], [80, 601], [128, 597]], abs(x))); },
    bellyD = (x, y, z) => breast(x, y, z) - 4 + 2.2 - fan(x, y) * step(-4, 12, z);
  const shieldE = (x, y) => { const q = abs(x), Y = y - 492; return max(q - line([[-37, 0], [-35, 9], [-30, 20], [-18, 25], [2, 26], [18, 21], [32, 11], [44, 0]], Y), -Y - 38, Y - 45); };
  const shieldD = (x, y, z) => breast(x, y, z) - 6, shield = (x, y, z) => { const e = shieldE(x, y), d = shieldD(x, y, z); return max(d - 2.5 * step(-6, -3.5, e) - 4.5 * sqrt(clamp(-(e + 6) / 22)), -d - 9, e * 0.85, -z); },
    // four long points of silver round it
    rays = (x, y, z) => { const X = abs(x), Y = y - 492, d = breast(x, y, z) - 4.5; const p = min(max(X - 6 * clamp(1 - (-Y - 30) / 34), -Y - 66, Y + 28), max(X - 6 * clamp(1 - (Y - 34) / 34), Y - 70, 28 - Y), max(abs(Y + 4) - 6 * clamp(1 - (X - 18) / 38), X - 58, 14 - X)); return max(d + 2 * abs(0), -d - 8, p * 0.7, -z); };
  const P = [
    // mail, wherever plate leaves a gap
    { ...on('mail', [...A.inTorso([...A.trunk(M), cap([0, 0.52, -0.012], [0, 0.74, 0.004], 0.088, 0.086, { ...M, k: 0.02 })]), ...S2.flatMap((s) => place(A.armF(s), A.upperArm(M, 1.0)))], [0, 538], 430, 6, 620, { group: null }), skin: A.skinned, ao: 0.75, keep: ([a, b, c]) => { const x = a / K, y = py(b), z = c / K; return (breastE(x, y, z) > -6 || abs(x) > 150) && y < 688; } },
    on('breast', [form(sheet(breast, breastE, 7, 2.5, 6))], [0, 500], 215, 3.4, 1900, { mat: (x, y, z) => (abs(x) > 96 && hole(x, y, z) > -7 ? TRIM : STEEL), e: breastE, uv: round, plane: (x, y, z) => (z > 0 ? 'breast' : 'back') }),
    on('belly', [form((x, y, z) => { const e = bellyE(x, y, z), d = bellyD(x, y, z); return max(d - 2 * step(-8.5, -6, e), -d - 8, e * 0.8); })], [0, 600, 40], 150, 2.7, 1500, { mat: edged(bellyE, 7), e: bellyE, uv: round, plane: 'belly' }),
    on('shield', [form(shield), form(rays)], [0, 494, 104], 74, 1.8, 620, { mat: (x, y, z) => (shieldE(x, y) < -5 ? PEARL : TRIM), e: (x, y) => (shieldE(x, y) > 0.8 ? -20 : shieldE(x, y)), uv: (x, y) => [x, y], plane: 'shield' }),
    on('collar', [form((x, y, z) => { const e = collarE(x, y, z); return max(sheet(neckD, () => e, 5, 1.8, 6)(x, y, z), -100); })], [0, 340], 125, 2.9, 900, { skin: only('torso'), mat: (x, y, z) => (collarE(x, y, z) > -6.5 && y < 380 ? TRIM : STEEL), e: collarE, uv: (x, y, z) => [atan2(x, z + 4) * 78, y], plane: 'collar' }),
    on('gorget', [form((x, y, z) => { const e = bothE(x, y, z); return max(plateD(x, y, z) - 2.2 * step(-10, -7, e) - 4 * max(0, 1 - abs(x) / 9), -body(x, y, z) - 2, e * 0.8); })], [0, 392], 150, 2.9, 1000, { skin: only('torso'), mat: (x, y, z) => (y > 366 && bothE(x, y, z) > -8.5 ? TRIM : STEEL), e: bothE, uv: round, plane: (x, y, z) => (z > 0 ? 'gorget' : 'nape') }),
  ];
  // a sash wound twice round his waist, and a crescent to hold it
  const hips = (x, y, z) => body(x, min(y, 745), z), sashY = (x, z) => 664 + (4 + 7 * cos(x / 60) - 0.03 * x) * step(-20, 60, z),
    fold = (x, y, z) => { const v = y - sashY(x, z), a = atan2(x, z), w = v + 5 * sin(a * 2.1 + 0.6); return 3.2 * abs(sin(w * 0.142 + 0.5 * sin(a * 3))) + 1.4 * sin(w * 0.31 + a * 2) - 4 * clamp((abs(v) - 14) / 12) ** 2; };
  const lames = (x, y, z, i) => { const d = hips(x, y, z) - 1 - 3.5 * i + 10 * step(74, 104, abs(x)) - 3 * max(0, 1 - abs(x) / 8) * step(0, 10, z), e = max([668, 692][i] - y, y - (z > 0 ? line(i ? [[0, 758], [20, 742], [70, 718], [130, 704]] : [[0, 729], [20, 714], [70, 696], [130, 690]], abs(x)) : [700, 718][i])); return [d, e]; };
  P.push(
    on('fauld', [0, 1].map((i) => form((x, y, z) => { const [d, e] = lames(x, y, z, 1 - i); return max(d - 2 * step(-8, -5, e), -d - 6, e * 0.8); })), [0, 710], 165, 3, 800, { mat: (x, y, z) => { const [d, e] = lames(x, y, z, 1), [d0, e0] = lames(x, y, z, 0); return (d > -3 && e < 1 ? e : e0) > -7 ? TRIM : STEEL; }, e: (x, y, z) => { const [d, e] = lames(x, y, z, 1); return d > -3 && e < 1 ? e : lames(x, y, z, 0)[1]; }, uv: round, plane: 'fauld' }),
    on('sash', [form((x, y, z) => { const d = hips(x, y, z) - 10 - fold(x, y, z); return max(d, -d - 12, abs(y - sashY(x, z)) - 27) * 0.75; })], [0, 668], 165, 2.8, 1100, { mat: () => SASH, uv: (x, y, z) => [atan2(x, z) * 118, y], plane: 'sash' }),
  );
  // its ends, and the weave that hangs before his legs
  P.push(...drape());
  for (const s of S2) {
    const n = RL(s), U = (x) => s * x - 156, sh = () => A.two('sh' + n, 'ua' + n, 0.06), a = (name, prims, mid, reach, cell, tris, o) => on(name, prims, mid, reach, cell, tris, { skin: sh, group: 'arm', near2: s, ...o });
    const dome = (x, y, z) => domeD(U(x), y, z) - 6 * step(-26, 0, domeE(U(x), y, z)) * step(1.5, 0.2, abs(angle(U(x), z))) - 2.4 * bump(z + 6, 7) * step(20, 60, U(x)), dE = (x, y, z) => domeE(U(x), y, z),
      // a second plate over the first, cut to a crescent
      over = (x, y, z) => domeD(U(x), y, z) - 7 - 2.4 * bump(z + 6, 7) * step(20, 60, U(x)), oE = (x, y, z) => { const u = U(x), g = abs(angle(u, z)); return max(y - line([[0, 420], [0.25, 404], [0.8, 398], [1.3, 412], [1.62, 430], [2, 428], [3.2, 404]], g), -guardU(u, y, z)); },
      gE = (x, y, z) => max((hypot((z + 6) / 97, (y - 417) / 122) - 1) * 88 - 7 * bump(z + 6, 26), y - 424), pol = (x, y, z) => [angle(U(x), z) * 90, y];
    P.push(
      a('dome', [form((x, y, z) => { const e = dE(x, y, z), d = dome(x, y, z); return max(d - 2.4 * step(-10, -7, e), -d - 5.5, e * 0.75); }), form((x, y, z) => { const e = oE(x, y, z), d = over(x, y, z); return max(d - 2.2 * step(-9, -6, e), -d - 7, e * 0.75); })], [s * 166, 405, -6], 124, 2.8, 1700, { mat: (x, y, z) => { const o = oE(x, y, z), up = over(x, y, z) > -3 && o < 1; return (up ? o : dE(x, y, z)) > -8.5 ? TRIM : STEEL; }, e: (x, y, z) => { const o = oE(x, y, z); return over(x, y, z) > -3 && o < 1 ? o : dE(x, y, z); }, uv: pol, plane: (x, y, z) => (over(x, y, z) > -3 && oE(x, y, z) < 1 ? 'over' : 'dome') }),
      a('guard', [form((x, y, z) => { const e = gE(x, y, z), g = guardU(U(x), y, z) * 0.85; return max(abs(g) - 2.2 - 1.3 * step(-9, -6, e), e); })], [s * 112, 358, -6], 116, 2.6, 640, { mat: edged(gE, 8.5), e: gE, uv: (x, y, z) => [z + 6, y], plane: 'guard' }),
      // where the arm comes out in front hangs a moon: waxing on his right, waning on his left
      { ...a('moon', [form((x, y, z) => { const r = hypot(s * x - 121, y - 468), w = z - 97 + 0.35 * (s * x - 121) - 0.05 * (y - 468); return max(r - 28, abs(w) - 4 + 0.05 * r - 2 * step(21, 23.5, r) - 2.6 * step(1, -2, max(r - 19, 17 - hypot(s * x - 112, y - 465)))); })], [s * 121, 468, 97], 36, 1.6, 420, { group: 'moon', mat: (x, y) => { const r = hypot(s * x - 121, y - 468); return r > 21.5 ? TRIM : max(r - 19, 17 - hypot(s * x - 112, y - 465)) < 0 ? PEARL : STEEL; }, e: (x, y) => hypot(s * x - 121, y - 468) - 28, uv: (x, y) => [s * x - 121, y - 468], plane: 'moon' }), art: (x, y) => ({ view: 'moon', f: [(s > 0 ? 0 : 68) + s * (x / 1) - 121, y - 468] }) },
    );
    // three lames down the outside of the arm, and under them mail that ends in points
    const F = A.armF(s), local = (x, y, z) => [-y / K, (s * x) / K, z / K],
      inArm = (x, y, z) => { const p = [x * K, my(y), z * K].map((v, i) => v - F.o[i]); return [-(p[0] * F.y[0] + p[1] * F.y[1] + p[2] * F.y[2]) / K, (s * (p[0] * F.x[0] + p[1] * F.x[1] + p[2] * F.x[2])) / K, (p[0] * F.z[0] + p[1] * F.z[1] + p[2] * F.z[2]) / K]; };
    const lame = (l, u, z) => { let best = [1e9, 0]; for (let i = 0; i < 3; i++) { const l1 = [74, 106, 137][i] + 7 * max(0, 1 - abs(z) / 22), l0 = [74, 106, 137][i] - 38, r = hypot(u, z), t = clamp((l - l0) / 38), R = 51.5 - i * 1.5 + 10 * t ** 1.6, e = max(l0 - l, l - l1, -10 - u), d = max(r - R - 1.8 * step(-6.5, -4.5, l - l1), R - 5 - r, e); if (d < best[0]) best = [d, e, l - l1]; } return best; },
      hem = (z, u) => 156 + 9 * abs(((atan2(z, u) * 2.4) % 1 + 1) % 1 - 0.5) * 2, sleeve = (l, u, z) => max(abs(hypot(u, z) - mix(47, 51, clamp((l - 60) / 100))) - 2.4, 60 - l, l - hem(z, u));
    const arm = (name, f, l, reach, cell, tris, o) => ({ ...part({ name, group: 'arm', near2: s, mid: [0, 0], reach, cell, tris, skin: () => 0, prims: place(F, [sculptField((x, y, z) => f(...local(x, y, z)) * K)]), ...o }), center: A.mid(s, l * K), skin: (x, y, z) => A.two('sh' + n, 'ua' + n, step(0.05, 0.2, A.along(s)(x, y, z))) });
    P.push(
      arm('lames', (l, u, z) => lame(l, u, z)[0] * 0.9, 92, 80, 2.4, 1300, { mat: (x, y, z) => (lame(...inArm(x, y, z))[2] > -6 ? TRIM : STEEL), e: (x, y, z) => lame(...inArm(x, y, z))[2], uv: (x, y, z) => { const [l, u, w] = inArm(x, y, z); return [atan2(w, u) * 55, l]; }, plane: 'lame' }),
      arm('sleeve', (l, u, z) => sleeve(l, u, z) * 0.8, 115, 76, 3.2, 420, { mat: () => 4, uv: (x, y, z) => { const [l, u, w] = inArm(x, y, z); return [atan2(w, u) * 50, l]; }, plane: 'sleeve' }),
    );
    // the tassets: three lames a side, from the front of the thigh round to the back of it, each cut to a point
    const SQ = 0.74, HALF = [[690, 1.07], [760, 1.0], [800, 0.97], [850, 0.91], [905, 0.86]], OUT = [[690, 151], [745, 163], [795, 173], [848, 183], [905, 194]],
      kOf = (x, y, z) => abs(atan2(z / SQ, s * x)) / line(HALF, y),
      tas = (x, y, z) => { const k = kOf(x, y, z), r = hypot(x, z / SQ); let b = [1e9, 0]; for (let i = 0; i < 3; i++) { const dip = 22 * max(0, 1 - abs(k - 0.42) / 0.42) - 6 * k, y0 = [752, 812, 880][i] + dip, y1 = [686, 742, 802][i], t = clamp((y - y1) / (y0 - y1)), R = line(OUT, y) - 9 + 12 * t, e = max(y1 - y, y - y0, (k - 1) * line(HALF, y) * 150), d = max(r - R - 2 * step(-8, -5.5, e), R - 9 - r, e) * 0.72; if (d < b[0]) b = [d, max(y - y0, (k - 1) * line(HALF, y) * 150), i]; } return b; };
    P.push(on('tassets', [form((x, y, z) => tas(x, y, z)[0])], [s * 130, 800], 150, 2.6, 1700, { group: 'hip', near2: s, skin: (x, y, z, a, b) => hang('sk' + n)(b), mat: (x, y, z) => (tas(x, y, z)[1] > -7 ? TRIM : STEEL), e: (x, y, z) => tas(x, y, z)[1], uv: (x, y, z) => [sign(z) * kOf(x, y, z) * 130, y - [0, 60, 128][tas(x, y, z)[2]]], plane: 'tasset' }));
  }
  return P;
}
// cloth: a woven panel in front that ends in points, the two ends of the sash over it, and a crescent where they meet
function drape() {
  const P = [], R = (y) => 121 + 0.17 * (y - 690), lie = (x, y, up = 0) => { const r = R(y) + up; return 0.86 * sqrt(max(0, r * r - x * x)); };
  const strip = (name, xs, rows, top, hem, up, wave, mat, plane) => { const m = new Raw(false), g = [];
    for (let i = 0; i <= xs; i++) { const u = i / xs; g.push(Array.from({ length: rows + 1 }, (_, j) => { const [x0, x1] = [0, 1].map((e) => e), y = mix(top(u), hem(u), j / rows), x = mat.at(u, y), z = lie(x, y, up) + wave(u, y); return m.v([x * K, my(y), z * K], [x * 0.7 + 14 * cos(u * 20), 8, z], 0x888888, Object.entries(hang('front')(my(y))).map(([b, w]) => [+b, w])); })); }
    for (let i = 0; i < xs; i++) for (let j = 0; j < rows; j++) { m.t(g[i][j], g[i + 1][j + 1], g[i + 1][j]); m.t(g[i][j], g[i][j + 1], g[i + 1][j + 1]); }
    return { name, group: 'hang', flat: 1, raw: m.mesh, mat: mat.m, e: mat.e, uv: (x, y) => [x, y], plane }; };
  const hem = [[0, 846], [0.1, 884], [0.2, 872], [0.33, 930], [0.42, 916], [0.5, 972], [0.58, 916], [0.67, 930], [0.8, 872], [0.9, 884], [1, 846]], wide = (y) => 58 + 0.045 * (y - 690);
  P.push(strip('weave', 20, 9, () => 690, (u) => line(hem, u), 0, (u, y) => 3.2 * sin(u * 17) * clamp((y - 690) / 200), { at: (u, y) => (2 * u - 1) * wide(y), m: (x, y) => 3, e: (x, y) => { const u = clamp((x / wide(y) + 1) / 2); return max(y - line(hem, u), abs(x) - wide(y)); } }, 'weave'));
  for (const [x0, lean, end, w] of [[48, 0.12, 902, 13], [66, 0.24, 838, 11]]) P.push(strip('end', 4, 7, () => 668, (u) => end - 26 * abs(2 * u - 1), 7 + (end > 850 ? 3 : 0), (u, y) => 2.4 * cos(u * 6.3) + 11 * step(770, 725, y), { at: (u, y) => x0 + lean * (y - 668) + (2 * u - 1) * w * mix(0.75, 1.2, (y - 668) / 230), m: () => 6, e: () => -20 }, 'end'));
  const zc = 115, moon = (x, y) => max(hypot(x - 48, y - 668) - 25, 19.5 - hypot(x - 56, y - 663));
  P.push(part({ name: 'clasp', group: 'hang', mid: [48, 668, zc], reach: 32, cell: 1.6, tris: 260, skin: spine, prims: [form((x, y, z) => { const e = moon(x, y), w = z - zc + 0.4 * (x - 48); return max(e, abs(w) - mix(1.5, 7, clamp(-e / 5))) * 0.8; }), form(capsule([34, 676, zc + 6], [62, 657, zc - 6], 3))], mat: () => TRIM, e: moon, uv: (x, y) => [x, y], plane: 'clasp' }));
  return P;
}

const make = { helm5: helm(), chest5: chest() }, LOW = { helm5: 210, chest5: 480 },
  // the plain figure that throws the shadow
  low = (L, tris) => { const Q = L.filter((q) => q.prims); return { cell: 0.018, tris, span: 1.25, center: [0, 1.1, 0], slack: 0.05, prims: Q.flatMap((q) => q.prims), skin: (x, y, z) => { let d = 9, s; for (const q of Q) { const e = abs(eval1(q.prims, x, y, z)); if (e < d) [d, s] = [e, q.skin]; } return s(x, y, z); } }; };
for (const L of Object.values(make)) for (const q of L) if (q.group && !q.art) q.art = ART[q.group];
for (const L of Object.values(make)) for (const q of L) if (q.art) { const f = q.art; q.art = (a, b, c, n) => f(a / K, py(b), c / K, n); }
const [what, one] = process.argv.slice(2), DIR = new URL('./.parts/', import.meta.url), at = (n) => new URL(n, DIR), t0 = Date.now(), pieces = {};
for (const k in make) if (what !== 'bake' || !one || one === k || !isMainThread) pieces[k] = { main: make[k], low: [low(make[k], LOW[k])] };

if (what === 'view') view(one);
else if (!isMainThread || what === 'bake') forge(import.meta.url, pieces, async () => {
  fs.mkdirSync(DIR, { recursive: true });
  const was = one ? JSON.parse(fs.readFileSync(at('vigil.json'))) : {}, seen = new Set(Object.keys(pieces).flatMap((k) => make[k].map((q) => q.group)));
  fs.writeFileSync(at('vigil.json'), JSON.stringify(Object.assign(was, Object.fromEntries(Object.entries(pieces).map(([k, g]) => [k, Object.fromEntries(Object.entries(g).map(([j, L]) => [j, L.map((q) => q.raw)]))])))));
  await Promise.all(Object.keys(VIEWS).filter((v) => seen.has(VIEWS[v][0])).map((v) => new Promise((ok, no) => execFile(process.execPath, [fileURLToPath(import.meta.url), 'view', v], (e, out, err) => (e ? no(err) : (process.stdout.write(out), ok()))))));
  fs.writeFileSync(at('vigil_views.json'), JSON.stringify(VIEWS));
  console.log(((Date.now() - t0) / 1000).toFixed(1) + ' s');
});
else {
  const raw = JSON.parse(fs.readFileSync(at('vigil.json'))), out = {};
  for (const [k, g] of Object.entries(pieces)) { out[k] = {}; for (const [j, L] of Object.entries(g)) { L.forEach((q, i) => (q.raw = raw[k][j][i])); const [o, M] = finish('vigil', L, true); out[k][j] = o; console.log(`${k}.${j}: ${M.p.length / 3} vertices, ${M.i.length / 3} triangles`); } }
  save('vigil', out, t0);
}

// One picture: for every pixel what is nearest there. Eight numbers each: what it is made of (-1 for nothing), which way it faces, how far inside its edge,
// how open it lies, and where on which pattern
function view(name) {
  const [group, side, [l, t, r, b], k0] = VIEWS[name], k = k0 * FINE, W = Math.round((r - l) * k), H = Math.round((b - t) * k), raw = JSON.parse(fs.readFileSync(at('vigil.json'))), F = new Float32Array(W * H * 9).fill(-1), Z = new Float32Array(W * H).fill(-1e9), who = new Int16Array(W * H).fill(-1), L = [];
  for (const g of Object.keys(make)) make[g].forEach((q, i) => { if (q.group === group && (group === 'moon' || (q.near2 ?? 1) > 0)) L.push([q, raw[g].main[i], g]); });
  // across the picture, down it, and towards whoever looks
  const see = group === 'moon' ? (x, y, z) => [(x > 0 ? 0 : 68) + abs(x) - 121 + (x > 0 ? 0 : 0), y - 468, z] : { front: (x, y, z) => [x, y, z], back: (x, y, z) => [x, y, -z], side: (x, y, z) => [z, y, x] }[side];
  const hit = new Float32Array(W * H * 3);
  L.forEach(([q, m], n) => { const P = []; for (let v = 0; v < m.p.length; v += 3) { const w = [m.p[v] / K, py(m.p[v + 1]), m.p[v + 2] / K], s = see(...w); P.push([(s[0] - l) * k, (s[1] - t) * k, s[2], ...w]); }
    for (let i = 0; i < m.i.length; i += 3) { const [a, c, d] = [P[m.i[i]], P[m.i[i + 1]], P[m.i[i + 2]]], area = (c[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (c[1] - a[1]); if (abs(area) < 1e-6) continue;
      for (let y = max(0, fl(min(a[1], c[1], d[1]) - 0.5)); y <= min(H - 1, max(a[1], c[1], d[1]) + 0.5); y++) for (let x = max(0, fl(min(a[0], c[0], d[0]) - 0.5)); x <= min(W - 1, max(a[0], c[0], d[0]) + 0.5); x++) {
        const X = x + 0.5, Y = y + 0.5, u = ((c[0] - X) * (d[1] - Y) - (d[0] - X) * (c[1] - Y)) / area, v = ((d[0] - X) * (a[1] - Y) - (a[0] - X) * (d[1] - Y)) / area, w = 1 - u - v; if (min(u, v, w) < -0.001) continue;
        const z = u * a[2] + v * c[2] + w * d[2], o = y * W + x; if (z > Z[o]) { Z[o] = z; who[o] = n; for (let e = 0; e < 3; e++) hit[o * 3 + e] = u * a[3 + e] + v * c[3 + e] + w * d[3 + e]; } } } });
  const solid = L.filter(([q]) => q.prims).map(([q]) => q.prims), dist = (x, y, z) => min(...solid.map((p) => eval1(p, x * K, my(y), z * K))) / K, names = [];
  for (let o = 0; o < W * H; o++) { if (who[o] < 0) continue;
    const [q] = L[who[o]], [x, y, z] = hit.subarray(o * 3, o * 3 + 3), h = 0.7; let N;
    if (q.prims) { const f = (a, c, d) => eval1(q.prims, a * K, my(c), d * K) / K; N = [f(x + h, y, z) - f(x - h, y, z), f(x, y + h, z) - f(x, y - h, z), f(x, y, z + h) - f(x, y, z - h)]; }
    else { const o1 = who[o + 1] === who[o] ? o + 1 : o, o0 = who[o - 1] === who[o] ? o - 1 : o; N = [-(hit[o1 * 3 + 2] - hit[o0 * 3 + 2]) / max(0.5, (o1 - o0) / k), 0, 1]; }
    const len = hypot(...N) || 1; N = N.map((v) => v / len); let open = 1; for (const [s, w] of [[5, 0.3], [13, 0.3], [30, 0.25]]) if (solid.length) open -= w * clamp(1 - dist(x + N[0] * s, y + N[1] * s, z + N[2] * s) / s);
    const pl = typeof q.plane === 'function' ? q.plane(x, y, z) : q.plane, uv = q.uv?.(x, y, z) ?? [0, 0]; let pi = names.indexOf(pl); if (pi < 0) pi = names.push(pl) - 1;
    F.set([q.mat?.(x, y, z) ?? 0, ...N, clamp(q.e?.(x, y, z) ?? -50, -99, 9), open, pi, ...uv], o * 9); }
  fs.writeFileSync(at(`vigil_${name}.bin`), Buffer.from(F.buffer)); fs.writeFileSync(at(`vigil_${name}.json`), JSON.stringify({ w: W, h: H, k: FINE, names }));
}
