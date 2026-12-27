// The Wax Bailiff, after concept-art/bosses/roster/03_thousand_lamps/10_the_wax_bailiff.jpg: a suit of old plate with candle wax for flesh, and a cage of
// fire on three chains. Run tools/night.py bailiff first.
import { studio, sculpted, breadths, curve, torn, two, read, fro, loft, capsule, ball, block, thorn, outline, line, step, mix, bump, clamp, max, min, abs, hypot, sin, cos, atan2, PI, SIDES } from './night.mjs';
import { BREADTHS } from '../js/nightrigs.js';

const S = studio('bailiff'), { form, along, add, cloth, tube, chain, strip, long, W, rig } = S, hung = breadths(BREADTHS, [1000, 1140, 1290]);
const at0 = (b, y = 0) => { const f = rig.FRAMES[rig.BONES[b]]; return f.o.map((v, k) => v + f.y[k] * y * rig.K); };

function make() {
  /* ---------- the barrel of him ---------- */
  const TR = [[470, 40, 90, -90, 90], [510, 20, 180, -150, 120], [570, 6, 236, -196, 160], [660, 0, 262, -220, 208], [760, 6, 280, -232, 240], [860, 14, 286, -232, 254], [930, 10, 262, -214, 236], [985, 4, 224, -190, 206], [1020, 0, 214, -184, 196]],
    trunk = loft(TR, { fat: 2.25, soft: 10 });
  const lame = (y, at, w = 7) => 9 * step(at - w, at + 1, y) * step(at + 34, at + 4, y);
  add({ name: 'body', box: [-310, 320, 470, 1016, -250, 280], cell: 8, tris: 3000, skin: (x, y) => (y > 890 ? two('torso', 'hips', step(900, 970, y)) : two('chest', 'torso', step(760, 870, y))), of: 'iron', lay: 'both', prims: [
    form((x, y, z) => max(trunk(x, y, z) - lame(y, 806) - lame(y, 870) - lame(y, 936) - 5 * bump(x + 18, 9) * step(120, 200, z), y - 1012), W),
    form(ball(-130, 640, 120, 130, 110, 100), { ...W, k: 0.05 }), form(ball(130, 640, 120, 130, 110, 100), { ...W, k: 0.05 }),
  ] });
  // his gorget, a plate with lilies on it, and a belt
  add({ name: 'gorget', box: [-90, 200, 490, 700, 20, 260], cell: 5.5, tris: 900, skin: 'chest', of: 'gold', lay: 'front', prims: [form((x, y, z) => max(trunk(x, y, z) - 14 - 40 * step(0, 1, 1), y - 650 + 0.6 * abs(x + 18), 560 - y, abs(x + 18) - 90) * 0.7 + 34, W), form((x, y, z) => max(abs(hypot(x - 60, z - 10) - 100) - 9, abs(y - 536 - 0.06 * x) - 24), W)] });
  add({ name: 'fleur', box: [-90, 90, 690, 860, 160, 300], cell: 4.6, tris: 600, skin: 'chest', of: 'gold', lay: 'front', prims: [form((x, y, z) => max(abs(trunk(x, y, z) - 14) - 5, abs(x + 18) * 1.2 + abs(y - 772) * line([[690, 0.9], [772, 0.9], [773, 0.7], [860, 0.7]], y) - 72), W)] });
  add({ name: 'belt', box: [-260, 260, 940, 1080, -230, 260], cell: 7, tris: 1100, skin: 'hips', of: 'iron', lay: 'both', prims: [form((x, y, z) => max(abs(trunk(x, 975, z) - 12) - 8, abs(y - 975 - 0.03 * x) - 20), W), form((x, y, z) => max(abs(trunk(x, 975, z) - 20) - 8, 985 - y, y - 1044 + 0.55 * abs(x + 4), -z), W)] });

  /* ---------- his head: a mask, and wax for hair ---------- */
  const skull = loft([[232, 52, 4, -20, 10], [240, 52, 40, -72, 60], [252, 52, 74, -98, 92], [300, 56, 92, -108, 116], [360, 60, 92, -100, 122], [420, 62, 82, -84, 118], [462, 66, 56, -50, 108], [494, 72, 22, 10, 92]], { fat: 2.2, soft: 8 });
  add({ name: 'head', box: [-60, 180, 230, 506, -114, 150], cell: 4, tris: 2300, skin: 'head', of: 'wax', lay: 'front', prims: [
    form(skull, W), form(capsule([84, 380, 118], [86, 424, 136], 6, 11), { ...W, k: 0.02 }), form(ball(84, 452, 112, 26, 7, 13), { ...W, k: 0.008 }), form(ball(86, 484, 98, 18, 11, 12), { ...W, k: 0.015 }),
    form(ball(48, 376, 128, 20, 9, 12), { ...W, sub: true, k: 0.006 }), form(ball(116, 380, 124, 17, 9, 12), { ...W, sub: true, k: 0.006 }), form(capsule([24, 358, 116], [70, 362, 122], 5, 4), { ...W, k: 0.01 }), form(capsule([100, 364, 122], [134, 368, 108], 4, 4), { ...W, k: 0.01 }),
  ] });
  add({ name: 'neck', box: [-80, 200, 470, 600, -110, 120], cell: 8, tris: 260, skin: 'neck', of: 'iron', lay: 'front', prims: [form(loft([[470, 60, 70, -80, 70], [540, 50, 104, -100, 92], [590, 40, 130, -110, 100]]), W)] });
  // it has run down over him: a cap, and ropes of it, that end in drops
  const cap = loft([[216, 52, 3, -30, -10], [226, 52, 40, -76, 60], [244, 52, 82, -108, 98], [300, 56, 105, -121, 129], [360, 60, 105, -113, 135], [420, 62, 95, -97, 131], [500, 66, 80, -84, 100]], { fat: 2.2, soft: 5 });
  const ropes = [], rope = (pts, r0, r1) => { const c = curve(pts, 5); for (let i = 1; i < c.length; i++) ropes.push(form(capsule(c[i - 1], c[i], mix(r0, r1, (i - 1) / (c.length - 1)), mix(r0, r1, i / (c.length - 1))), { ...W, k: 0.022 })); const e = c.at(-1); ropes.push(form(ball(e[0], e[1] + r1, e[2], r1 * 1.4, r1 * 2, r1 * 1.4), { ...W, k: 0.01 })); };
  for (const [x0, y0, x1, y1, x2, y2, z, r] of [[-30, 300, -110, 420, -130, 560, 150, 26], [-20, 340, -70, 470, -84, 700, 196, 26], [-26, 420, -40, 520, -56, 640, 206, 20], [-60, 380, -170, 470, -190, 560, 110, 20], [-70, 480, -110, 620, -126, 790, 214, 22], [-84, 560, -98, 660, -60, 700, 214, 20], [150, 330, 182, 430, 150, 610, 170, 18], [156, 380, 150, 520, 124, 690, 206, 18], [150, 300, 210, 380, 230, 470, 90, 18], [60, 620, 60, 660, 58, 740, 216, 22], [110, 600, 120, 680, 130, 860, 232, 17], [96, 600, 88, 680, 70, 800, 230, 14]])
    rope([[x0, y0, 60], [x1, y1, (z + 60) / 2 + 40], [x2, y2, z + 6]], r, r * 0.42);
  add({ name: 'mane', box: [-230, 270, 224, 900, -130, 270], cell: 6.4, tris: 4200, skin: (x, y, z) => two('head', 'chest', step(400, 540, y)), of: 'wax', lay: 'front', prims: [
    form((x, y, z) => max(cap(x, y, z), z - 66 + 0.35 * max(0, 330 - y)), W), ...ropes,
    // down his back too
    ...[[-60, 640], [0, 720], [60, 690], [120, 620]].map(([x, y]) => form(capsule([x * 0.8 + 30, 330, -90], [x, y, -226], 28, 10), { ...W, k: 0.03 })),
  ] });

  /* ---------- shoulders, and what burns on them ---------- */
  for (const [s, b, cx, cy, rx, ry] of [[1, 'u1L', 330, 500, 178, 160], [-1, 'u1R', -276, 480, 150, 150]]) {
    const cap = ball(cx, cy + 20, -6, rx, ry, 176);
    add({ name: 'pauldron', box: [cx - rx - 30, cx + rx + 30, cy - ry - 10, cy + ry + 30, -210, 200], cell: 6.4, tris: 1700, skin: () => two('chest', b, 0.7), of: 'iron', lay: 'both', prims: [
      form((x, y, z) => { const q = cap(x, y, z), low = cy + 86 + 26 * abs(sin((x - cx) * 0.021 + z * 0.012)); return max(abs(q + 7) - 9 - 5 * step(low - 26, low - 14, y), y - low); }, W),
      // the high collar of it
      form((x, y, z) => max(abs(hypot((x - cx) * 1, (z + 6) * 0.82) - rx * 0.86) - 9, abs(y - cy + 86 + 0.1 * abs(z)) - 96, s * (x - cx) + rx * 0.48) * 0.8, W),
    ] });
    const drops = [], top = cy + 20 - ry;
    for (let i = 0; i < 11; i++) { const a = -1.9 + i * 0.44, r = 0.55 + 0.1 * sin(i * 5), x = cx + s * 12 + rx * 0.99 * sin(a) * 0.92, z = -6 + 176 * cos(a) * 0.92, y = cy - 22, l = 60 + 70 * abs(sin(i * 2.3 + s)); drops.push(form(capsule([cx + (x - cx) * r, top + 34, -6 + (z + 6) * r], [x, y, z], 17, 12), { ...W, k: 0.03 }), form(capsule([x, y, z], [x * 1.01, y + l, z * 1.02], 12, 5), { ...W, k: 0.012 }), form(ball(x * 1.01, y + l, z * 1.02, 7, 12, 7), W)); }
    const wicks = s > 0 ? [[352, 352, 40, 30, 62], [448, 330, 6, 32, 70], [394, 316, -60, 22, 56]] : [[-248, 290, 20, 32, 96], [-316, 350, 34, 24, 56], [-192, 310, -30, 20, 50]];
    add({ name: 'wax', box: [cx - rx - 40, cx + rx + 40, 240, cy + 180, -220, 220], cell: 6, tris: 2300, skin: () => two('chest', b, 0.7), of: 'wax', lay: 'both', prims: [
      form((x, y, z) => max(cap(x, y, z) - 9, y - cy + 40 + 18 * sin(x * 0.05) + 14 * sin(z * 0.06)), W), ...drops,
      ...wicks.flatMap(([x, y, z, r, h]) => [form((X, Y, Z) => max(hypot(X - x, Z - z) - r * mix(0.86, 1.25, step(y, y + h * 1.5, Y)), y + 5 * sin(X * 0.2) - Y, Y - y - h * 1.6), { ...W, k: 0.02 }), form(ball(x, y - 2, z, r * 0.6, 12, r * 0.6), { ...W, sub: true, k: 0.006 })]),
    ] });
    for (const [x, y, z, r] of wicks) for (const o of [[1, 0, 0.1], [0, 0, 1]]) strip('flame', [[x, y + 6, z], [x + 2, y - 30, z], [x - 2, y - 66 - r, z]], r * 1.9, o, { chest: 0.3, [b]: 0.7 });
    // plates down his arm, each under the last
    const U = b, F = 'f1' + (s > 0 ? 'L' : 'R'), H = 'h1' + (s > 0 ? 'L' : 'R'), lu = long(U), lf = long(F);
    add({ name: 'rerebrace', near: [at0(U, lu * 0.62), lu * 0.5 + 60], cell: 6, tris: 1200, skin: U, of: 'iron', lay: 'both', prims: [
      ...[0.4, 0.55, 0.7].map((t, i) => along(U, (x, y, z) => { const c = lu * t, r = 104 - 9 * i; return max(abs(hypot(x, z) - r - 0.16 * (y - c)) - 6, abs(y - c) - 32 - 6 * cos(atan2(x, z) * 2)) * 0.9; })), along(U, capsule([0, 0, 0], [0, lu, 0], 80, 62)),
    ] });
    add({ name: 'cowter', near: [at0(F, 0), 150], cell: 5.6, tris: 900, skin: F, of: 'iron', lay: 'both', prims: [along(F, ball(0, 0, 0, 84, 80, 80)), along(F, (x, y, z) => max(abs(hypot(x, y * 0.92) - 96 - 14 * cos(atan2(x, y) * 3)) - 7, abs(z + 6) - 30)), along(F, thorn([0, -10, -60], [10, -46, -150], 44), { k: 0.02 })] });
    add({ name: 'vambrace', near: [at0(F, lf * 0.6), lf * 0.6 + 70], cell: 5.4, tris: 1200, skin: F, of: 'iron', lay: 'both', prims: [along(F, (x, y, z) => { const r = line([[0, 66], [lf * 0.4, 84], [lf * 0.8, 72], [lf, 82], [lf + 20, 92]], y), a = atan2(x, z); return max(hypot(x, z) - r - 5 * step(lf * 0.86, lf * 0.92, y) - 4 * bump(abs(a), 0.1), 20 - y, y - lf - 14 - 10 * cos(a)) * 0.85; })] });
    for (const [x, t, l] of [[0.5, 0.35, 120], [-0.4, 0.6, 90], [1.8, 0.75, 70]]) { const p = S.from(F, [80 * sin(x), lf * t, 80 * cos(x)]); add({ name: 'drip', box: [p[0] - 40, p[0] + 40, p[1] - 30, p[1] + l + 40, p[2] - 30, p[2] + 30], cell: 4.4, tris: 170, skin: F, of: 'wax', prims: [form(ball(...p, 24, 26, 18), W), form(capsule(p, [p[0], p[1] + l, p[2]], 12, 5), { ...W, k: 0.02 }), form(ball(p[0], p[1] + l, p[2], 9, 16, 9), W)] }); }
    // a fist of iron
    add({ name: 'fist', near: [at0(H, 60), 135], cell: 4.6, tris: 1500, skin: H, of: 'iron', lay: 'both', prims: [
      along(H, block(0, 48, -14, 62, 44, 34, 16)), along(H, (x, y, z) => max(hypot(x * 0.86, z + 6) - 70 + 0.12 * y, -24 - y, y - 34) * 0.9, { k: 0.01 }),
      ...[0, 1, 2, 3].flatMap((k) => { const x = -47 + k * 31; return [along(H, block(x, 92, 2, 13.5, 24, 19, 6)), along(H, block(x, 112, -42, 13, 19, 25, 6)), along(H, block(x, 74, -74, 12.5, 26, 14, 6)), along(H, ball(x, 74, 24, 12, 12, 12))]; }), along(H, capsule([64, 40, -30], [40, 92, -76], 19, 15)),
    ] });
  }
  // a shield no larger than a hand, over the joint of his arm
  add({ name: 'badge', box: [140, 320, 530, 750, 120, 250], cell: 4.6, tris: 700, skin: 'chest', of: 'gold', lay: 'front', prims: [form(outline([[160, 576], [196, 562], [234, 540], [270, 560], [306, 566], [296, 640], [286, 690], [238, 738], [192, 700], [174, 640]], 196, 224, { round: 5, bevel: 26 }), W)] });
  // mail, where a plate does not reach
  for (const [x, y0, y1, z, w, b] of [[-240, 580, 730, 150, 60, 'chest'], [330, 620, 790, 130, 70, 'chest'], [280, 640, 840, 170, 40, 'chest']]) cloth({ name: 'mail', of: 'mail', lay: 'front', nu: 5, na: 5, a0: -1, a1: 1, P: (u, a) => [x + a * w, mix(y0, y1, u) + 26 * u * sin(a * 9), z + 8 * sin(a * 3)], bone: () => b });

  /* ---------- two crosses of iron stand on his back ---------- */
  for (const [x, y, tilt, k] of [[-92, 260, -0.5, 0.9], [262, 230, 0.52, 1.15]]) {
    const R = (a, r) => [x + sin(tilt + a) * r * k, y - cos(tilt + a) * r * k, -120], q = [form(capsule(R(PI, 250), R(0, 90), 12, 9), W), form(capsule(R(-PI / 2, 92), R(PI / 2, 92), 10), W)];
    for (const a of [0, PI / 2, -PI / 2]) q.push(form(thorn(R(a, 88), R(a, 88 + (a ? 56 : 92)), 20), W), form(capsule(R(a - 0.22, 74), R(a + 0.22, 74), 6), W));
    for (const a of [PI / 4, -PI / 4, (3 * PI) / 4, (-3 * PI) / 4]) { const c = R(a, 62); q.push(form((X, Y, Z) => max(hypot(hypot(X - c[0], Y - c[1]) - 26 * k, Z + 120) - 6, hypot(X - x, Y - y) - 70 * k), W)); }
    add({ name: 'cross', box: [x - 230, x + 230, y - 230, y + 290, -150, -90], cell: 5, tris: 1000, skin: 'chest', of: 'iron', prims: q });
  }
  // one more candle, on the left-hand one
  add({ name: 'candle', box: [-140, -50, 150, 270, -160, -80], cell: 5, tris: 300, skin: 'chest', of: 'wax', prims: [form((x, y, z) => max(hypot(x + 96, z + 120) - 22 - 0.1 * (y - 166), 166 - y, y - 236), W), form(capsule([-104, 220, -112], [-110, 262, -108], 9, 4), { ...W, k: 0.01 })] });
  for (const o of [[1, 0, 0], [0, 0, 1]]) strip('flame', [[-96, 172, -120], [-94, 130, -120], [-98, 92, -120]], 44, o, 'chest');

  /* ---------- below his belt ---------- */
  const R0 = [[980, 0, 232, -206, 214], [1100, 0, 306, -266, 250], [1300, 0, 400, -350, 300], [1500, 0, 450, -400, 330]], ring = (y, a, o = 0) => { const [x, w, b, f] = read(R0, y); return [x + (w + o) * sin(a), y, (b + f) / 2 + ((f - b) / 2 + o) * cos(a)]; };
  for (const [a0, a1, y1, seed] of [[-0.55, 0.1, 1520, 1], [0, 0.62, 1500, 2], [0.95, 1.9, 1400, 3], [1.7, 2.7, 1470, 4], [2.5, 3.6, 1500, 5], [3.45, 4.5, 1480, 6], [4.3, 5.35, 1400, 7]])
    cloth({ name: 'rag', of: 'rag', nu: 12, na: 8, a0, a1, P: (u, a) => { const y = mix(1000, y1, u), t = (a - a0) / (a1 - a0), p = ring(y, a, 14 * sin(t * 10 + seed) * step(0, 0.3, u) - 24 * (seed % 2)); return p; }, uv: (u, a) => [fro((a - a0) / (a1 - a0) + seed * 0.31), u], bone: (u, a) => hung(mix(1000, y1, u), a) });
  // plates over his hips, two to a side
  for (const s of SIDES) add({ name: 'tasset', box: s > 0 ? [60, 420, 930, 1180, -240, 280] : [-420, -60, 930, 1180, -240, 280], cell: 7, tris: 1500, skin: () => two('hips', s > 0 ? 'thL' : 'thR', 0.45), of: 'iron', lay: 'both', prims: [0, 1].map((i) =>
    form((x, y, z) => { const c = [978, 1060][i], a = atan2(x * s, z), r = hypot(x, z * 1.04), R = 236 + 0.62 * (y - 960) + 14 - 9 * i; return max(abs(r - R) - 8, abs(y - c) - 52 - 12 * cos(a * 4), (0.62 - a) * 200, (a - 2.3) * 200) * 0.72; }, W)) });
  // the plate that hangs before him, and his keys
  add({ name: 'apron', box: [-110, 110, 1010, 1300, 190, 290], cell: 5, tris: 800, skin: () => two('hips', 'ga0', 0.8), of: 'gold', lay: 'front', prims: [form(outline([[-86, 1020], [84, 1020], [70, 1130], [58, 1206], [-12, 1280], [-82, 1200], [-80, 1100]], 236, 262, { round: 5, bevel: 30 }), W)] });
  const key = (x0, x1, y0, y1, z, s) => [form(capsule([x0, y0, z], [x1, y1, z], 10, 9), W), form(block(x1 - s * 24, y1 - 34, z, 22, 7, 6), W), form(block(x1 - s * 24, y1 - 8, z, 22, 7, 6), W), form(ball(x0, y0 + 34, z, 15, 9, 15), W), form((x, y, w) => hypot(hypot(x - x0, y - y0 + 24) - 24, w - z) - 8, W)];
  add({ name: 'keys', box: [30, 230, 1000, 1320, 230, 310], cell: 4.4, tris: 1500, skin: 'key', of: 'brass', lay: 'front', prims: [form((x, y, z) => hypot(hypot(x - 130, y - 1070) - 42, z - 262) - 8, W), ...key(118, 100, 1130, 1284, 270, 1), ...key(146, 158, 1130, 1294, 282, -1), ...key(180, 190, 1110, 1210, 262, -1)] });

  /* ---------- legs like the piers of a bridge ---------- */
  for (const [n, s] of [['L', 1], ['R', -1]]) {
    const T = 'th' + n, H = 'sh' + n, lt = long(T), ls = long(H), ank = rig.FRAMES[rig.BONES['ft' + n]].o.map((v) => v / rig.K)[0];
    add({ name: 'cuisse', near: [at0(T, lt * 0.55), lt * 0.6 + 90], cell: 7, tris: 1100, skin: T, of: 'iron', lay: 'both', prims: [along(T, (x, y, z) => { const r = line([[0, 118], [lt * 0.5, 124], [lt, 96]], y); return max(hypot(x, z) - r - 7 * step(lt * 0.5, lt * 0.5 + 8, y), -30 - y, y - lt) * 0.9; })] });
    add({ name: 'poleyn', near: [at0(H, 0), 190], cell: 6, tris: 1400, skin: H, of: 'iron', lay: 'front', prims: [along(H, ball(0, 0, 10, 106, 104, 104)), form((x, y, z) => { const q = at0(H).map((v, i) => (i === 1 ? rig.floor - v / rig.K : v / rig.K)); return max(abs(hypot((x - q[0]) * 0.95, z - q[2] + 14) - 118 + 0.12 * abs(y - q[1])) - 7, abs(y - q[1] - 10) - 74 + 0.5 * abs(x - q[0]) * step(0, 1, 1), -z + q[2] - 30) * 0.85; }, W)] });
    add({ name: 'greave', near: [at0(H, ls * 0.62), ls * 0.6 + 70], cell: 6.4, tris: 1200, skin: H, of: 'iron', lay: 'both', prims: [along(H, (x, y, z) => { const r = line([[0, 84], [ls * 0.4, 98], [ls * 0.85, 72], [ls, 92]], y); return max(hypot(x, z) - r - 6 * bump(x, 10) * step(0, 40, -z) - 7 * step(ls * 0.88, ls * 0.92, y), 40 - y, y - ls - 6) * 0.86; })] });
    const toe = s * 46;
    add({ name: 'sabaton', box: [ank - 130 + min(0, toe), ank + 130 + max(0, toe), 1470, 1625, -110, 270], cell: 6, tris: 1300, skin: 'ft' + n, of: 'iron', lay: 'front', prims: [form((x, y, z) => { const t = clamp((z + 60) / 280), c = ank + toe * t, h = mix(1484, 1572, t ** 0.9), w = line([[0, 78], [0.45, 92], [0.8, 74], [1, 20]], t), l = 5 * step(0.5, 0.2, abs((((z + 60) / 52) % 1) - 0.4)); return max(hypot((x - c) / w, max(0, 1610 - y) / (1610 - h + l + 6)) * w - w, y - 1611, -90 - z, z - 236) * 0.6; }, W)] });
    tube('fire', curve([[ank - 60, 1604, 60], [ank - 20, 1606, 200], [ank + toe + 40, 1606, 230], [ank + 90, 1604, 90]], 5), [...Array(16)].map((_, i) => 7 + 5 * sin(i * 2)), 'ft' + n, { k: 5 });
  }

  /* ---------- the cage ---------- */
  const C = 640, corner = (a) => (cos(PI / 6) / cos(((((a % (PI / 3)) + PI / 3) % (PI / 3)) - PI / 6))), hex = (x, z) => hypot(x, z) / corner(atan2(x, z));
  const cg = (f, o = {}) => along('cg', (x, y, z) => f(x, y - C, z), o), post = (a, r, y0, y1, w) => cg(capsule([r * sin(a), y0, r * cos(a)], [r * sin(a), y1, r * cos(a)], w));
  add({ name: 'cage', near: [at0('cg', C), 330], cell: 5.6, tris: 6200, skin: 'cg', of: 'iron', prims: [
    ...[[-150, 186, 15], [150, 186, 15], [6, 178, 8]].map(([y, r, h]) => cg((x, Y, z) => max(abs(hex(x, z) - r) - 12, abs(Y - y) - h))),
    ...Array.from({ length: 6 }, (_, i) => (i * PI) / 3).flatMap((a) => [post(a, 184, -150, 150, 12), post(a + PI / 9, 170, -150, 150, 6.5), post(a + (2 * PI) / 9, 170, -150, 150, 6.5), cg(thorn([188 * sin(a), 150, 188 * cos(a)], [240 * sin(a), 176, 240 * cos(a)], 18)), cg(thorn([188 * sin(a), -150, 188 * cos(a)], [236 * sin(a), -176, 236 * cos(a)], 16)), cg(capsule([178 * sin(a), -156, 178 * cos(a)], [50 * sin(a), -252, 50 * cos(a)], 11, 10)), cg(thorn([120 * sin(a), 214, 120 * cos(a)], [150 * sin(a), 300, 150 * cos(a)], 26))]),
    // a pierced roof and a pierced floor
    cg((x, y, z) => { const r = hex(x, z), Y = -156 - (178 - r) * 0.72, a = atan2(x, z) * 6; return max(abs(y - Y) - 5, r - 178, 44 - hypot((r - 108) * 1.1, 34 * sin(a / 2) * 1.6) > 0 ? 44 - hypot((r - 108) * 1.1, 54 * abs(sin(a / 2))) : -9) * 0.75; }), cg((x, y, z) => max(abs(hypot(hex(x, z), (y - 150) * 1.6) - 176) - 6, 152 - y) * 0.7),
    cg((x, y, z) => hypot(hypot(x, y + 286) - 32, z) - 9), cg(ball(0, -250, 0, 56, 20, 56)),
  ] });
  add({ name: 'coals', near: [at0('cg', C), 200], cell: 10, tris: 700, skin: 'cg', of: 'fire', prims: [cg((x, y, z) => hypot(x, y * 0.86, z) - 142 - 14 * sin(x * 0.05) * sin(y * 0.06) * sin(z * 0.05 + 1))] });
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 120 + 50 * abs(sin(i * 3)), y = -60 + 30 * (i % 5), p = (k, up) => S.from('cg', [r * k * sin(a), C + y - up, r * k * cos(a)]); strip('flame', [p(1, 0), p(1.35, 60), p(1.5, 150), p(1.4, 250 + 40 * sin(i))], 120, [cos(a), 0, -sin(a)], 'cg'); }
  // melted wax that runs out of it
  for (const [a, l] of [[0.4, 150], [2.2, 110], [4.1, 130]]) { const p = S.from('cg', [150 * sin(a), C + 190, 150 * cos(a)]), q = S.from('cg', [150 * sin(a), C + 190 + l, 150 * cos(a)]); tube('fire', [p, p.map((v, k) => mix(v, q[k], 0.7)), q], [8, 4, 9], 'cg'); }
  for (let i = 0; i < 3; i++) { const a = (i * 2 * PI) / 3 + 0.3; chain('iron', [S.from('cg', [0, 6, 0]), S.from('cg', [178 * sin(a), C - 160, 178 * cos(a)])], 15, 'cg', { th: 5 }); }
  return S.parts;
}
await sculpted(import.meta.url, 'bailiff', { main: make });
