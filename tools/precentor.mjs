// The Precentor, after concept-art/bosses/roster/04_choir_stair/13_*.jpg: four arms of china, a crown of tuning forks, and the staves they beat time to.
// Run tools/night.py precentor first.
import { studio, sculpted, breadths, curve, torn, two, read, fro, loft, capsule, ball, thorn, outline, line, step, mix, bump, clamp, max, min, abs, hypot, sin, cos, atan2, PI, SIDES } from './night.mjs';
import { BREADTHS } from '../js/nightrigs.js';

const S = studio('precentor'), { form, along, add, cloth, tube, chain, beads, bead, arm, hand, halo, strip, raw, long, from, W, rig } = S, hung = breadths(BREADTHS, [890, 1100, 1320]);
const ROWS = [[740, 0, 88, -76, 78], [800, 0, 100, -84, 88], [880, 0, 134, -116, 116], [960, 0, 178, -152, 150], [1080, 0, 236, -204, 194], [1280, -2, 314, -266, 244], [1460, -6, 362, -300, 276], [1580, -8, 372, -310, 290]];
const gown = (y, a, out = 0, k = 1) => {
  const [x, w, b, f] = read(ROWS, y), g = k * step(840, 1250, y), fold = g * (17 * sin(a * 11 + 0.9 * sin(y * 0.006)) + 9 * sin(a * 23 + y * 0.004)) + out;
  return [x + (w + fold) * sin(a), y, (b + f) / 2 + ((f - b) / 2 + fold) * cos(a)];
};
// the cloak: from her shoulders, and out to both sides
const CAPE = [[500, 0, 120, -70, 40], [560, 0, 200, -104, 60], [640, 0, 210, -120, 60], [760, 0, 226, -160, 80], [880, 0, 290, -220, 110], [1000, 0, 410, -290, 140], [1130, 0, 530, -360, 160], [1300, 0, 590, -430, 170]];
const cape = (y, a, out = 0) => { const [x, w, b, f] = read(CAPE, y), k = step(620, 1100, y), fold = k * (22 * sin(a * 9 + y * 0.004) + 10 * sin(a * 19)) + out; return [x + (w + fold) * sin(a), y, (b + f) / 2 + ((f - b) / 2 + fold) * cos(a)]; };
const capeBone = (y, a) => (y > 830 ? hung(y, a) : two('chest', 'hips', step(700, 830, y)));

function make() {
  /* ---------- her face, and what she wears on it ---------- */
  const skull = loft([[262, 0, 6, -60, 0], [276, 0, 36, -86, 30], [300, 0, 50, -96, 46], [340, 0, 56, -98, 54], [390, 0, 53, -86, 55], [430, 0, 46, -64, 54], [462, 0, 33, -44, 50], [482, 0, 18, -10, 44], [492, 0, 4, 10, 30]], { fat: 2.15, soft: 6 });
  add({ name: 'head', box: [-70, 70, 256, 498, -104, 84], cell: 3, tris: 2300, skin: 'head', of: 'porcelain', lay: 'front', prims: [
    form(skull, W), form(capsule([0, 356, 54], [0, 412, 70], 4.5, 8), { ...W, k: 0.012 }), form(ball(0, 435, 54, 17, 4.5, 9), { ...W, k: 0.005 }), form(ball(0, 445, 52, 14, 5.5, 8), { ...W, k: 0.005 }), form(ball(0, 476, 42, 14, 10, 11), { ...W, k: 0.01 }),
    ...SIDES.flatMap((s) => [form(ball(s * 27, 365, 56, 16, 6.5, 12), { ...W, sub: true, k: 0.005 }), form(capsule([s * 12, 348, 56], [s * 42, 346, 46], 4, 4), { ...W, k: 0.01 }), form(ball(s * 34, 400, 38, 16, 18, 16), { ...W, k: 0.02 })]),
  ] });
  add({ name: 'eyes', box: [-50, 50, 350, 380, 20, 60], cell: 4, tris: 120, skin: 'head', of: 'black', prims: SIDES.map((s) => form(ball(s * 27, 365, 40, 17, 9, 8), W)) });
  add({ name: 'neck', box: [-60, 60, 462, 580, -70, 50], cell: 5, tris: 360, skin: (x, y) => two('neck', 'head', step(530, 470, y)), of: 'iron', lay: 'front', prims: [form((x, y, z) => loft([[462, 0, 34, -46, 30], [520, 0, 38, -48, 32], [580, 0, 54, -54, 40]])(x, y, z) - 2.4 * sin(y * 0.5), W)] });
  // a collar that stands
  cloth({ name: 'collar', of: 'gold', lay: 'front', nu: 5, na: 24, a0: 0.5, a1: 2 * PI - 0.5, P: (u, a) => { const w = mix(74, 62, u) * (1 - 0.12 * sin(u * PI)); return [w * 1.05 * sin(a), mix(560, 462, u) + 22 * cos(a) * u, -8 + w * 0.96 * cos(a)]; }, bone: () => ({ chest: 1 }), facing: -1 });

  // the hood of her cloak
  const HOOD = [[262, 0, 50, -108, 20], [300, 0, 72, -122, 26], [360, 0, 82, -126, 28], [430, 0, 86, -120, 26], [500, 0, 112, -112, 34], [560, 0, 170, -110, 56]], op = (u) => mix(0.92, 0.72, u);
  const veil = (u, v, d = 0) => { const y = mix(262, 552, u), [x, w, b, f] = read(HOOD, y), o = op(u), a = mix(o, 2 * PI - o, v); return [x + (w + d + 5 * step(420, 540, y) * sin(a * 9)) * sin(a), y, (b + f) / 2 + ((f - b) / 2 + d) * cos(a)]; }, vb = (u) => two('head', 'chest', step(0.4, 0.95, u));
  cloth({ name: 'veil', of: 'cape', lay: 'front', nu: 14, na: 30, a0: 0, a1: 1, P: (u, v) => veil(u, v), bone: vb });
  for (const v of [0, 1]) tube('gold', Array.from({ length: 14 }, (_, i) => veil(i / 13, v, 3)), 4, vb, { k: 4 });

  /* ---------- the crown: everything in it sounds one note ---------- */
  add({ name: 'crown', box: [-100, 100, 196, 420, -116, 84], cell: 3.6, tris: 2400, skin: 'head', of: 'gold', lay: 'front', prims: [
    form((x, y, z) => { const a = atan2(x, z + 26), r = hypot(x / 0.86, z + 26), low = 302 + 36 * step(0.3, 0.9, abs(a)) + (abs(a) < 0.42 ? 16 * (1 - abs(a) / 0.42) : 0), hi = 262 - 20 * abs(sin(a * 5)); return max(abs(r - 82) - 5 - 2 * bump(y - low + 8, 5), y - low, hi - y) * 0.75; }, W),
    ...SIDES.flatMap((s) => [form(capsule([s * 66, 300, 26], [s * 74, 396, 6], 7, 3), W), form((x, y, z) => hypot(hypot(x - s * 44, y - 246) - 18, z - 30) - 4.5, W), form((x, y, z) => hypot(hypot(x - s * 78, y - 250) - 16, z - 4) - 4.5, W)]),
    form(ball(0, 288, 58, 9, 17, 8), W),
  ] });
  const forks = [];
  for (const [deg, r0, r1, r2, gap] of [[0, 70, 118, 250, 15], [31, 78, 124, 232, 13], [-31, 78, 124, 232, 13], [58, 84, 128, 226, 12], [-58, 84, 128, 226, 12]]) {
    const a = (deg * PI) / 180, p = (r, q) => [r * sin(a) + q * cos(a), 334 - r * cos(a) + q * sin(a), 8 - 26 * (abs(deg) / 58)];
    forks.push(form(capsule(p(r0, 0), p(r1, 0), 9, 8), W), ...SIDES.flatMap((s) => [form(capsule(p(r1, 0), p(r1 + 16, s * gap), 8, 7.5), { ...W, k: 0.006 }), form(capsule(p(r1 + 16, s * gap), p(r2 - 14, s * gap), 7.5, 6), W), form(thorn(p(r2 - 14, s * gap), p(r2, s * gap), 6), W)]), form(ball(...p(r1 - 12, 0), 14, 14, 10), W));
  }
  add({ name: 'forks', box: [-215, 215, 76, 300, -40, 34], cell: 3.6, tris: 2000, skin: 'head', of: 'gold', prims: forks });
  halo({ x: 0, y: 330, z: -44, inner: 150, outer: 168, from: -1.72, to: 1.72, bone: 'head', th: 4.4, fret: 34, tris: 1800, rays: [[16, 196, 7], [-16, 196, 7], [45, 200, 8], [-45, 200, 8], [74, 196, 7], [-74, 196, 7], [88, 236, 10], [-88, 236, 10]] });
  for (const s of SIDES) { chain('gold', [[s * 96, 336, -10], [s * 96, 400, -10]], 6, 'head', { th: 2.4, sides: 3, n: 6 }); add({ name: 'drop', box: [s * 96 - 14, s * 96 + 14, 396, 440, -24, 4], cell: 3, tris: 80, skin: 'head', of: 'gold', prims: [form(thorn([s * 96, 402, -10], [s * 96, 436, -10], 6), W)] }); }

  /* ---------- body ---------- */
  const trunk = loft([[520, 0, 60, -50, 30], [556, 0, 136, -76, 44], [600, 0, 150, -88, 64], [650, 0, 134, -86, 84], [700, 0, 108, -76, 74], [760, 0, 90, -72, 72], [820, 0, 102, -84, 88], [900, 0, 142, -118, 118]], { fat: 2.2, soft: 7 });
  add({ name: 'body', box: [-170, 170, 514, 900, -124, 128], cell: 5.6, tris: 2200, skin: (x, y) => (y > 800 ? two('torso', 'hips', step(810, 880, y)) : two('chest', 'torso', step(690, 780, y))), of: 'porcelain', lay: 'front', prims: [form((x, y, z) => max(trunk(x, y, z), y - 896), W), ...SIDES.map((s) => form(ball(s * 52, 642, 58, 54, 52, 44), { ...W, k: 0.016 }))] });
  add({ name: 'gorget', box: [-130, 130, 516, 632, -110, 130], cell: 4.4, tris: 1500, skin: 'chest', of: 'gold', lay: 'front', prims: [form((x, y, z) => max(abs(trunk(x, y, z) - 10) - 6, 528 - y, y - 590 + 0.42 * abs(x) * step(-10, 30, z) - 34 * step(34, 0, abs(x)) * step(0, 30, z)) * 0.8, W), form(thorn([0, 600, 98], [0, 626, 104], 9), W)] });
  const rib = (x, y, z) => trunk(x, y, z) - 7 - 5 * max(bump(abs(((x / 34 + 40.5) % 1) - 0.5), 0.1), bump(y - 726 - 0.2 * abs(x), 6), bump(y - 760 - 0.2 * abs(x), 6));
  add({ name: 'corset', box: [-140, 140, 676, 830, -100, 114], cell: 4.2, tris: 1900, skin: (x, y) => two('chest', 'torso', step(690, 780, y)), of: 'iron', lay: 'front', prims: [form((x, y, z) => max(rib(x, y, z), 684 + 0.22 * abs(x) * step(-10, 30, z) - y, y - 812), W)] });
  add({ name: 'belt', box: [-150, 150, 776, 906, -120, 140], cell: 4.6, tris: 1400, skin: () => two('torso', 'hips', 0.6), of: 'gold', lay: 'front', prims: [form((x, y, z) => max(abs(trunk(x, min(y, 860), z) - 16) - 7, 786 + 0.12 * abs(x) - 18 * step(50, 0, abs(x)) - y, y - 836 - 64 * step(64, 0, abs(x)) * step(0, 40, z)) * 0.85, W)] });
  add({ name: 'boss', box: [-60, 60, 872, 1020, 110, 190], cell: 4.4, tris: 700, skin: () => two('hips', 'ga0', 0.6), of: 'iron', lay: 'front', prims: [form(outline([[-46, 900], [-20, 888], [20, 888], [46, 900], [50, 926], [0, 1014], [-50, 926]], 150, 170, { round: 5, bevel: 20 }), W)] });
  // plates of wrought iron on her hips
  for (const s of SIDES) add({ name: 'tasset', box: s < 0 ? [-240, -30, 800, 1080, -150, 190] : [30, 240, 800, 1080, -150, 190], cell: 5, tris: 1300, skin: () => two('hips', s > 0 ? 'ga1' : 'ga7', 0.4), of: 'iron', lay: 'front', prims: [
    form((x, y, z) => { const [c, w, b, f] = read(ROWS, y), g = hypot((x - c) / (w + 26), (z - (b + f) / 2) / ((f - b) / 2 + 26)) - 1, a = atan2((x - c) / w, (z - (b + f) / 2) / ((f - b) / 2)) * s, low = line([[0.2, 840], [0.45, 950], [0.8, 1000], [1.15, 1064], [1.5, 980], [2.2, 900]], a); return max(abs(g * 170) - 7 - 4 * bump(y - low + 14, 9), y - low, 812 - y, 0.3 - a > 0 ? (0.3 - a) * 150 : -9, (a - 2.2) * 150) * 0.7; }, W),
  ] });
  // her beads, and a cross on each string
  for (const s of SIDES) {
    beads('gold', curve([[s * 56, 822, 118], [s * 58, 900, 150], [s * 80, 980, 176], [s * 140, 1066, 194], [s * 156, 1130, 198]], 8), 6.5, (t) => ({ hips: 1 - t, [s > 0 ? 'ga1' : 'ga7']: t }), 14);
    const [x, y, z] = [s * 166, 1186, 206];
    add({ name: 'cross', box: [x - 32, x + 32, y - 50, y + 54, z - 12, z + 12], cell: 3.4, tris: 260, skin: s > 0 ? 'ga1' : 'ga7', of: 'gold', prims: [form(capsule([x, y - 42, z], [x, y + 46, z], 6), W), form(capsule([x - 24, y - 12, z], [x + 24, y - 12, z], 6), W), form(ball(x, y - 12, z, 11, 11, 9), W)] });
  }

  /* ---------- shoulders ---------- */
  for (const s of SIDES) {
    const n = s > 0 ? '1L' : '1R', c = [s * 176, 528, -14], skin = () => two('chest', 'u' + n, 0.35);
    add({ name: 'pauldron', box: s > 0 ? [80, 280, 420, 600, -130, 110] : [-280, -80, 420, 600, -130, 110], cell: 4.4, tris: 1700, skin, of: 'iron', lay: 'front', prims: [
      form((x, y, z) => { const q = hypot((x - c[0]) / 92, (y - c[1] - 20) / 74, (z - c[2]) / 96) - 1, a = atan2((x - c[0]) * s, z - c[2]); return max(abs(q * 78) - 6 - 4 * bump(abs(((a * 1.9 + 9.5) % 1) - 0.5), 0.1), y - 552 - 24 * abs(sin(a * 3))) * 0.72; }, W),
      form((x, y, z) => max(abs(hypot((x - c[0]) / 0.92, z - c[2]) - 74 - 0.25 * (540 - y)) - 6, (s * (x - c[0]) + 26) * 0.9, 424 + 0.5 * abs(z - c[2]) - y, y - 540) * 0.75, W),
    ] });
    // thorns of iron that stand on them, tied by arches
    const sp = [];
    const P = [-0.15, 0.24, 0.66, 1.1, 1.5].map((a, i) => { const l = [96, 132, 132, 120, 92][i], b = [c[0] + s * 58 * sin(a), 520 - 52 * cos(a), c[2]], d = [s * sin(a + 0.12), -cos(a + 0.12), -0.2]; sp.push(form(capsule(b, b.map((v, k) => v + d[k] * l * 0.8), 7, 5.5), W), form(thorn(b.map((v, k) => v + d[k] * l * 0.78), b.map((v, k) => v + d[k] * l * 1.22), 13), W)); return b.map((v, k) => v + d[k] * l * 0.52); });
    for (let i = 1; i < 5; i++) { const m = P[i].map((v, k) => (v + P[i - 1][k]) / 2 - (k < 2 ? (((v + P[i - 1][k]) / 2 - c[k]) * 0.14) : 0)); sp.push(form(capsule(P[i - 1], m, 5), W), form(capsule(m, P[i], 5), W)); }
    add({ name: 'thorns', box: s > 0 ? [100, 380, 300, 560, -90, 30] : [-380, -100, 300, 560, -90, 30], cell: 4, tris: 1500, skin, of: 'iron', prims: sp });
    // a wheel of gold that pins her cloak
    const m = [s * 107, 572, 92];
    add({ name: 'clasp', box: [m[0] - 40, m[0] + 40, 532, 612, 60, 116], cell: 3.6, tris: 700, skin: 'chest', of: 'gold', lay: 'front', prims: [form((x, y, z) => hypot(hypot(x - m[0], y - 572) - 27, z - 92) - 7, W), form(ball(m[0], 572, 94, 11, 11, 10), W), ...[0, 1, 2, 3].map((i) => { const a = (i * PI) / 2; return form(capsule([m[0], 572, 92], [m[0] + 34 * sin(a), 572 + 34 * cos(a), 92], 5), W); }), form((x, y, z) => max(hypot(x - m[0], y - 572) - 27, abs(z - 84) - 4), W)] });
    // the short cape over that arm
    const U = 'u' + n, l = long(U);
    cloth({ name: 'sleeve', of: 'cape', lay: 'front', nu: 8, na: 24, P: (u, a) => { const p = from(U, [0, mix(-10, l * 0.62, u), 0]), r = mix(62, 70, u) + 5 * sin(a * 7) * u; return [p[0] + s * 8 * u * cos(a), p[1] - r * cos(a) + 20 * u * step(0, -1, cos(a)), p[2] + r * sin(a)]; }, bone: (u) => two('chest', U, step(0, 0.5, u)) });
    raw('gold', (m2) => m2.tube(Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * 2 * PI, p = from(U, [0, l * 0.62, 0]), r = 71 + 5 * sin(a * 7); return S.at(p[0] + s * 8 * cos(a), p[1] - r * cos(a) + 20 * step(0, -1, cos(a)), p[2] + r * sin(a)); }), 5 * S.K, 4, 0x808080, [[rig.BONES[U], 1]], true));
  }

  /* ---------- arms ---------- */
  for (const n of ['1L', '1R', '2L', '2R']) {
    const s = n[1] === 'L' ? 1 : -1, F = 'f' + n, lf = long(F), up = n[0] === '1';
    arm(n, { r: [42, 42, 27], cell: 5 });
    hand(n, { s: 0.72, joint: 'gold', fat: 1.35, curl: up ? 1.75 : n === '2R' ? 0.5 : 0.35, paint: { lay: 'front' } });
    // gold at her wrists and at her elbows, that ends in a point
    add({ name: 'cuff', near: [rig.FRAMES[rig.BONES[F]].o.map((v, k) => v + rig.FRAMES[rig.BONES[F]].y[k] * lf * 0.86 * rig.K), 70], cell: 3.8, tris: 520, skin: F, of: 'gold', lay: 'front', prims: [along(F, (x, y, z) => { const a = atan2(x, z); return max(abs(hypot(x, z) - line([[lf * 0.68, 33], [lf * 0.9, 31], [lf, 40]], y)) - 4, lf * 0.8 - 18 * abs(sin(a * 2.5)) - y, y - lf - 2) * 0.8; })] });
    add({ name: 'point', near: [rig.FRAMES[rig.BONES[F]].o, 110], cell: 4, tris: 260, skin: F, of: 'gold', prims: [along(F, thorn([0, 8, 26], [0, -48, 66], 19)), along(F, (x, y, z) => hypot(hypot(x, z) - 38, (y - 20) * 0.8) - 6)] });
    if (up) {
      // a baton: it lies across her palm
      const palm = from('h' + n, [-8, 56, -26]), b = (y) => palm.map((v, k) => v + [s * 0.52, -0.82, 0.24][k] * y);
      tube('gold', [b(-60), b(-50), b(-30), b(10), b(40), b(52)], [3, 13, 9, 11, 8, 10], 'h' + n, { k: 7 });
      tube('light', [b(50), b(180), b(320)], [6.5, 4.6, 1.2], 'h' + n, { k: 6 });
    } else {
      const w = from(F, [0, lf * 0.92, 0]);
      beads('brass', curve([[w[0] - 26, w[1] + 20, w[2]], [w[0] - 34, w[1] + 90, w[2]], [w[0], w[1] + 150, w[2]], [w[0] + 30, w[1] + 84, w[2]], [w[0] + 22, w[1] + 20, w[2]]], 6), 6, F, 13);
      chain('iron', curve([[w[0], w[1] + 24, w[2] - 20], [w[0] - s * 40, w[1] + 150, w[2] - 90], [w[0] - s * 110, w[1] + 200, w[2] - 130], [w[0] - s * 180, w[1] + 120, w[2] - 130]], 5), 10, F, { th: 3.6 });
      // and a strip of what she was wrapped in
      strip('band', curve([[w[0], w[1] + 14, w[2] - 26], [w[0] + s * 60, w[1] + 70, w[2] - 60], [w[0] + s * 130, w[1] + 120, w[2] - 90], [w[0] + s * 190, w[1] + 230, w[2] - 140], [w[0] + s * 280, w[1] + 260, w[2] - 170]], 4), (u) => 26 * (1 - 0.6 * u), [0.2, 0.9, 0.5], F);
    }
  }

  /* ---------- skirts and cloak ---------- */
  const down = (u) => mix(830, 1580, u);
  cloth({ name: 'gown', of: 'shift', lay: 'front', nu: 26, na: 80, P: (u, a) => { const p = gown(down(u), a); return [p[0], p[1] - 80 * u ** 8 * torn((a + PI) / (2 * PI), 34, 3), p[2]]; }, bone: (u, a) => hung(down(u), a) });
  for (const [a0, a1, y1, seed] of [[0.16, 0.95, 1590, 1], [0.85, 1.9, 1500, 2], [1.8, 2.9, 1540, 3], [2.8, 3.9, 1560, 4], [3.8, 4.75, 1540, 5], [4.6, 5.45, 1500, 6], [5.33, 6.12, 1590, 7]]) {
    const P = (u, a) => { const y = mix(836, y1, u), t = (a - a0) / (a1 - a0); return gown(y, a, 18 + 26 * u + 10 * sin(t * 9 + seed) * u, 1.2); }, fr = seed === 1 || seed === 7;
    cloth({ name: 'over', of: fr ? 'cape' : 'rag', ...(fr ? { lay: 'front' } : { uv: (u, a) => [fro((a - a0) / (a1 - a0) + seed * 0.37), u] }), nu: 16, na: 9, a0, a1, P: (u, a) => { const p = P(u, a); return fr ? [p[0], p[1] - 90 * u ** 6 * torn((a - a0) / (a1 - a0), 3, seed), p[2]] : p; }, bone: (u, a) => hung(mix(836, y1, u), a) });
    if (fr) for (const a of [a0, a1]) tube('gold', Array.from({ length: 12 }, (_, i) => P((i / 11) * 0.94, a)), 4, (t) => hung(mix(836, y1, t), a), { k: 4 });
  }
  cloth({ name: 'panel', of: 'cape', lay: 'front', nu: 16, na: 4, a0: -1, a1: 1, P: (u, q) => { const y = mix(880, 1400 - 56 * abs(q), u), w = line([[880, 46], [1100, 58], [1340, 70], [1400, 66]], y), x = q * w, p = gown(y, atan2(x, 200), 36, 0); return [x, y, p[2] + 5 * (1 - q * q)]; }, bone: (u, q) => hung(mix(880, 1400, u), q * 0.14) });
  for (const s of SIDES) tube('gold', Array.from({ length: 12 }, (_, i) => { const y = mix(884, 1342, i / 11), x = s * line([[880, 46], [1100, 58], [1340, 70], [1400, 66]], y); return [x, y, gown(y, atan2(x, 200), 40, 0)[2]]; }), 4, (t) => hung(mix(884, 1342, t), s * 0.14), { k: 4 });

  const from0 = 0.86, to0 = 2 * PI - 0.86;
  cloth({ name: 'cloak', of: 'cape', lay: 'front', nu: 26, na: 56, a0: from0, a1: to0, P: (u, a) => { const y = mix(516, 1330, u), q = torn((a + PI) / (2 * PI), 22, 9), p = cape(y, a); return [p[0], y - 150 * u ** 6 * q - 60 * u * step(1.9, 0.9, min(a, 2 * PI - a)), p[2]]; }, bone: (u, a) => capeBone(mix(516, 1330, u), a) });
  for (const a of [from0, to0]) tube('gold', Array.from({ length: 20 }, (_, i) => { const u = i / 19, y = mix(516, 1330, u), p = cape(y, a, 3); return [p[0], y - 60 * u - 60 * u ** 6, p[2]]; }), 5, (t) => capeBone(mix(516, 1330, t), a), { k: 4 });
  // two bands down its edges, that end in crosses
  for (const [s, L] of [[1, [[596, 116, 30, 84], [700, 118, 33, 112], [800, 142, 35, 130], [900, 184, 38, 160], [1030, 264, 43, 196], [1150, 318, 48, 214], [1190, 330, 46, 216]]], [-1, [[596, -122, 30, 84], [700, -124, 33, 112], [800, -150, 35, 130], [900, -204, 38, 160], [1030, -286, 43, 196], [1130, -340, 48, 214], [1170, -354, 46, 216]]]]) {
    const y1 = L.at(-1)[0], at = (u, q) => { const y = mix(596, y1, u), [x, w, z] = read(L, y); return [x + q * w * 0.94, y + s * q * w * 0.5 * step(800, 1100, y) * -1, z + 8 * (1 - q * q)]; }, b = (u) => { const y = mix(596, y1, u); return y > 830 ? hung(y, s * 0.72) : two('chest', 'hips', step(700, 830, y)); };
    cloth({ name: 'stole', of: 'cape', lay: 'front', nu: 18, na: 4, a0: -1, a1: 1, P: at, bone: (u) => b(u) });
    for (const q of SIDES) tube('gold', Array.from({ length: 16 }, (_, i) => at(i / 15, q)), 4, b, { k: 4 });
    const [x, , z] = read(L, y1), e = [x + s * 10, y1 + 6, z];
    add({ name: 'end', box: [e[0] - 80, e[0] + 80, e[1] - 60, e[1] + 100, z - 14, z + 20], cell: 4, tris: 900, skin: 'gb' + (s > 0 ? 1 : 7), of: 'gold', prims: [form(thorn([e[0], e[1] + 30, z], [e[0] + s * 14, e[1] + 84, z], 15), W), form(thorn([e[0], e[1], z], [e[0] - 66, e[1] - s * 18, z], 13), W), form(thorn([e[0], e[1], z], [e[0] + 66, e[1] + s * 18 - 20, z], 13), W), form((X, Y, Z) => hypot(hypot(X - e[0], Y - e[1] - 4) - 32, Z - z) - 5.5, W), form(ball(e[0], e[1] + 4, z, 13, 13, 9), W)] });
  }
  // two shoes of iron, and nothing under them
  for (const [x, y0, y1, z] of [[34, 1540, 1664, 30], [-68, 1530, 1636, -10]]) add({ name: 'shoe', box: [x - 40, x + 40, y0 - 10, y1 + 6, z - 40, z + 70], cell: 5, tris: 260, skin: () => two('gb0', 'gc0', 0.7), of: 'iron', prims: [form(capsule([x, y0, z - 10], [x, y0 + 60, z], 24, 27), W), form(thorn([x, y0 + 50, z], [x, y1, z + 44], 27), { ...W, k: 0.01 })] });

  /* ---------- what is being sung ---------- */
  for (const [b, s] of [['sa', 1], ['sb', -1]]) {
    const A = (t, k) => { const a = s * mix(0.42, 2.75, t), r = 610 + 60 * sin(t * 7 + s) - 90 * step(0.75, 1, t) - 120 * step(0.18, 0, t), y = 330 + 110 * sin(t * 6.4 + (s > 0 ? 0.6 : 2.2)) + 90 * t, w = 15 * (0.35 + 0.65 * sin(t * PI)); return [r * sin(a), y + k * w, r * 0.86 * cos(a) - 0.3 * k * w]; };
    for (let k = -2; k <= 2; k++) tube('light', Array.from({ length: 34 }, (_, i) => A(i / 33, k)), Array.from({ length: 34 }, (_, i) => 3.4 * step(0, 0.12, i / 33) * step(1, 0.86, i / 33) + 0.3), b, { k: 3 });
    for (let i = 0; i < 9; i++) {
      const t = 0.1 + 0.09 * i, k = [1, -1, 2, 0, -2, 1, 0, 2, -1][i], p = A(t, k), h = k > 0 ? -74 : 74, q = A(t + 0.032, k + 0.4);
      raw('light', (m) => { bead(m, p, 13, b, 0.8); if (i % 3 === 1) bead(m, q, 13, b, 0.8); });
      tube('light', [[p[0], p[1], p[2]], [p[0], p[1] + h, p[2]]], 3, b, { k: 3 });
      if (i % 3 === 1) { tube('light', [q, [q[0], q[1] + h, q[2]]], 3, b, { k: 3 }); tube('light', [[p[0], p[1] + h, p[2]], [q[0], q[1] + h, q[2]]], 5, b, { k: 3 }); }
      else if (i % 3 === 0) tube('light', [[p[0], p[1] + h, p[2]], [p[0] + 22, p[1] + h * 0.72, p[2]], [p[0] + 24, p[1] + h * 0.45, p[2]]], [4, 3, 0.6], b, { k: 3 });
    }
  }
  return S.parts;
}
await sculpted(import.meta.url, 'precentor', { main: make });
