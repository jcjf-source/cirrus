// The Glass Soloist, after concept-art/bosses/roster/04_choir_stair/15_*.jpg: a saint out of a window, with four wings of coloured glass, in the middle of
// a note. Run tools/night.py soloist first.
import { studio, sculpted, breadths, curve, torn, two, read, fro, loft, capsule, ball, thorn, outline, line, step, mix, bump, clamp, max, min, abs, hypot, sin, cos, atan2, PI, SIDES } from './night.mjs';
import { BREADTHS } from '../js/nightrigs.js';

const S = studio('soloist'), { form, along, add, cloth, tube, arm, hand, halo, raw, long, W, rig } = S, hung = breadths(BREADTHS, [860, 1050, 1230]);
const ROWS = [[740, 0, 80, -66, 68], [800, 0, 98, -82, 80], [860, 0, 116, -98, 94], [960, 2, 148, -132, 118], [1080, 10, 206, -184, 146], [1220, 20, 306, -254, 196], [1340, 26, 380, -310, 236], [1540, 26, 420, -340, 260]];
const gown = (y, a, out = 0, k = 1) => {
  const [x, w, b, f] = read(ROWS, y), g = k * step(900, 1250, y), fold = g * (20 * sin(a * 9 + 0.9 * sin(y * 0.006)) + 9 * sin(a * 19 + y * 0.004)) + out;
  return [x + (w + fold) * sin(a), y, (b + f) / 2 + ((f - b) / 2 + fold) * cos(a)];
};

function make() {
  /* ---------- her face, with its mouth open ---------- */
  const skull = loft([[282, 50, 5, -56, 0], [296, 50, 34, -80, 30], [320, 49, 47, -90, 44], [356, 46, 52, -90, 52], [396, 42, 49, -76, 53], [428, 36, 38, -50, 50], [448, 32, 22, -14, 46], [458, 30, 5, 8, 34]], { fat: 2.15, soft: 6 });
  add({ name: 'head', box: [-20, 116, 276, 466, -98, 80], cell: 2.8, tris: 2200, skin: 'head', of: 'china', lay: 'front', prims: [
    form(skull, W), form(capsule([48, 336, 52], [44, 380, 66], 4, 7), { ...W, k: 0.012 }), form(ball(36, 405, 54, 17, 17, 12), { ...W, k: 0.008 }), form(ball(35, 407, 66, 10, 11, 14), { ...W, sub: true, k: 0.004 }), form(ball(32, 446, 40, 15, 10, 11), { ...W, k: 0.012 }),
    ...SIDES.flatMap((s) => [form(ball(46 + s * 24, 348, 53, 15, 6, 11), { ...W, sub: true, k: 0.005 }), form(capsule([46 + s * 11, 330, 54], [46 + s * 38, 333, 44], 4, 3.5), { ...W, k: 0.01 })]),
  ] });
  add({ name: 'throat', box: [10, 60, 390, 424, 40, 62], cell: 3.4, tris: 80, skin: 'head', of: 'black', prims: [form(ball(35, 407, 52, 9, 10, 5), W)] });
  add({ name: 'neck', box: [-50, 80, 440, 560, -70, 50], cell: 4.6, tris: 420, skin: (x, y) => two('neck', 'head', step(500, 450, y)), of: 'glass', lay: 'front', prims: [form(loft([[440, 28, 30, -42, 28], [490, 20, 34, -46, 28], [550, 8, 56, -54, 40]]), W)] });
  // a helm of gold about it, and a crown on that
  add({ name: 'helm', box: [-26, 124, 236, 440, -108, 72], cell: 3.4, tris: 2600, skin: 'head', of: 'gold', lay: 'front', prims: [
    form((x, y, z) => { const q = skull(x, y, z) - 8, a = abs(x - 48), open = z > 0 ? y - 300 - 0.3 * abs(a - 24) : -9; return max(q, y - 430, z > 2 ? min(open, 44 - a) : -9) * 0.75; }, W),
    ...[-52, -26, 0, 26, 52].flatMap((d, i) => { const a = (d * PI) / 180, p = (r, z) => [48 + r * sin(a), 332 - r * cos(a), z]; return [form(thorn(p(46, 26 - abs(d) * 0.4), p([84, 100, 128, 100, 84][i], 16 - abs(d) * 0.4), 9), W)]; }),
  ] });

  /* ---------- a rose window behind it ---------- */
  const C = [54, 318, -58];
  cloth({ name: 'rose', of: 'glass', lay: 'both', nu: 1, na: 60, a0: -2.15, a1: 2.15, P: (u, a) => { const r = mix(150, 108, u); return [C[0] + r * sin(a), C[1] - r * cos(a), C[2]]; }, bone: () => ({ halo: 1 }) });
  cloth({ name: 'rose', of: 'glass', lay: 'both', facing: -1, nu: 1, na: 60, a0: -2.15, a1: 2.15, P: (u, a) => { const r = mix(150, 108, u); return [C[0] + r * sin(a), C[1] - r * cos(a), C[2] - 5]; }, bone: () => ({ halo: 1 }) });
  halo({ x: C[0], y: C[1], z: C[2] - 2, inner: 106, outer: 152, from: -2.15, to: 2.15, bone: 'halo', th: 5, fret: 0.001, tris: 3400, rays: [[14, 262, 16], [-12, 206, 8], [-34, 236, 11], [38, 214, 9], [58, 248, 13], [-58, 200, 8], [-82, 232, 13], [84, 214, 9], [104, 234, 12], [-104, 204, 8], [122, 200, 8]] });
  for (let i = 0; i < 17; i++) { const a = -2.1 + (i * 4.2) / 16; tube('gold', [[C[0] + 106 * sin(a), C[1] - 106 * cos(a), C[2]], [C[0] + 152 * sin(a), C[1] - 152 * cos(a), C[2]]], 3.6, 'halo', { k: 4 }); }

  /* ---------- a body of small panes ---------- */
  const trunk = loft([[500, 8, 54, -50, 32], [530, 6, 108, -70, 46], [560, 4, 122, -82, 66], [610, 0, 112, -80, 84], [660, -2, 88, -70, 66], [720, -4, 72, -62, 60], [780, 0, 86, -72, 72], [860, 0, 116, -98, 94]], { fat: 2.2, soft: 7 });
  add({ name: 'body', box: [-150, 150, 494, 866, -106, 116], cell: 4.8, tris: 3000, skin: (x, y) => (y > 760 ? two('torso', 'hips', step(770, 840, y)) : two('chest', 'torso', step(650, 740, y))), of: 'glass', lay: 'front', prims: [form((x, y, z) => max(trunk(x, y, z), y - 862), W), ...[[-54, 584], [58, 588]].map(([x, y]) => form(ball(x, y, 56, 49, 48, 44), { ...W, k: 0.012 }))] });
  add({ name: 'bodice', box: [-130, 130, 600, 700, -20, 124], cell: 4, tris: 900, skin: () => two('chest', 'torso', 0.4), of: 'gold', lay: 'front', prims: [form((x, y, z) => max(abs(trunk(x, y, z) - 7) - 5, 632 + 14 * cos(x * 0.05) - y, y - 654 - 20 * step(30, 0, abs(x)) - 6 * cos(x * 0.1), -z) * 0.8, W), form(thorn([0, 640, 84], [0, 570, 78], 10), W)] });
  add({ name: 'belt', box: [-140, 140, 750, 900, -110, 130], cell: 4.4, tris: 1500, skin: () => two('torso', 'hips', 0.7), of: 'gold', lay: 'front', prims: [form((x, y, z) => max(abs(trunk(x, min(y, 850), z) - 10) - 6, 772 - 0.16 * abs(x) - y, y - 812 + 0.1 * abs(x) - 70 * step(52, 0, abs(x)) * step(0, 40, z)) * 0.82, W)] });
  for (const s of SIDES) for (const i of [0, 1]) add({ name: 'tasset', box: s < 0 ? [-200, -20, 780, 990, -140, 160] : [20, 200, 780, 990, -140, 160], cell: 4.8, tris: 800, skin: () => two('hips', s > 0 ? 'ga1' : 'ga7', 0.35), of: 'glass', lay: 'front', prims: [
    form((x, y, z) => { const [c, w, b, f] = read(ROWS, y), g = hypot((x - c) / (w + 24 - 6 * i), (z - (b + f) / 2) / ((f - b) / 2 + 24 - 6 * i)) - 1, a = atan2((x - c) / w, (z - (b + f) / 2) / ((f - b) / 2)) * s, low = [860, 950][i] + 24 * step(0.3, 1.2, a) - 20 * step(1.4, 2.2, a); return max(abs(g * 140) - 6 - 3 * bump(y - low + 8, 6), y - low + 8 * cos(a * 6), low - 100 - y, (0.42 - a) * 130, (a - 2.3) * 130) * 0.7; }, W),
  ] });

  /* ---------- shoulders and arms ---------- */
  for (const [n, s] of [['1L', 1], ['1R', -1]]) {
    const U = 'u' + n, F = 'f' + n, H = 'h' + n, lf = long(F), mid = (b, y) => rig.FRAMES[rig.BONES[b]].o.map((v, k) => v + rig.FRAMES[rig.BONES[b]].y[k] * y * rig.K);
    arm(n, { r: [34, 32, 21], of: 'glass', ball: 'black', cell: 4.2 });
    hand(n, { s: 0.58, of: 'hand', joint: 'gold', fat: 1.3, curl: 0.3, paint: { lay: 'front' } });
    const c = [s > 0 ? 136 : -110, 548, -14];
    add({ name: 'pauldron', box: [c[0] - 90, c[0] + 90, 450, 660, -100, 80], cell: 4.2, tris: 1700, skin: () => two('chest', U, 0.6), of: 'glass', lay: 'front', prims: [0, 1].map((i) => form((x, y, z) => { const X = (x - c[0]) * s, r = 58 + 9 * i, d = hypot(X + 8, (y - c[1] - i * 34) * 0.96, z - c[2]) - r, low = c[1] + 22 + i * 50 + 7 * cos(z * 0.09 + X * 0.05); return max(abs(d) - 5 - 3 * bump(y - low + 6, 6), y - low, c[1] - 74 + i * 60 - y, -X - 52) * 0.8; }, W)) });
    add({ name: 'horn', box: [c[0] - 110, c[0] + 90, 440, 570, -60, 60], cell: 4, tris: 360, skin: 'chest', of: 'gold', prims: [form(thorn([c[0] - s * 46, 540, 16], [c[0] - s * 40, 466, 0], 17), W), form(capsule([c[0] - s * 46, 540, 16], [c[0] - s * 30, 580, 36], 9, 5), { ...W, k: 0.006 })] });
    add({ name: 'cuff', near: [mid(F, 0), 90], cell: 3.8, tris: 520, skin: F, of: 'gold', lay: 'front', prims: [along(F, (x, y, z) => max(abs(hypot(x, z) - 32 - 0.12 * abs(y - 14)) - 4, abs(y - 26 - 10 * cos(atan2(x, z) * 2)) - 9)), along(F, thorn([0, 14, 22], [0, -26, 58], 13))] });
    add({ name: 'cuff', near: [mid(H, 0), 60], cell: 3.6, tris: 320, skin: F, of: 'gold', lay: 'front', prims: [along(F, (x, y, z) => max(abs(hypot(x, z) - 25 - 0.2 * (y - lf + 16)) - 4, abs(y - lf + 14) - 11))] });
  }

  /* ---------- legs ---------- */
  for (const [a, b, H, N, A, T, r] of [['l0', 'l1', [26, 860, 10], [34, 1150, 58], [40, 1456, 34], [30, 1626, 92], 1], ['r0', 'r1', [60, 860, -30], [72, 1150, -26], [84, 1440, -80], [84, 1566, -20], 0.95]]) {
    add({ name: 'thigh', box: [-60, 160, 850, 1180, -110, 130], cell: 5, tris: 800, skin: a, of: 'glass', lay: r === 1 ? 'front' : undefined, prims: [form(capsule(H, N, 58 * r, 42 * r), W)] });
    add({ name: 'shin', box: [-40, 170, 1110, 1510, -150, 140], cell: 5, tris: 1000, skin: b, of: 'glass', lay: r === 1 ? 'front' : undefined, prims: [form(capsule(N, N.map((v, k) => mix(v, A[k], 0.35)), 38 * r, 42 * r), W), form(capsule(N.map((v, k) => mix(v, A[k], 0.35)), A, 42 * r, 25 * r), { ...W, k: 0.01 })] });
    add({ name: 'knee', box: [N[0] - 60, N[0] + 60, N[1] - 80, N[1] + 100, N[2] - 20, N[2] + 90], cell: 4, tris: 700, skin: b, of: 'gold', lay: r === 1 ? 'front' : undefined, prims: [form((x, y, z) => { const d = abs(x - N[0]) * 1.5 + abs(y - N[1] - 8) * 0.9; return max(d - 66, abs(z - N[2] - 48 + d * 0.32) - 9) * 0.6; }, W)] });
    add({ name: 'foot', box: [T[0] - 60, T[0] + 60, A[1] - 40, T[1] + 8, A[2] - 60, T[2] + 40], cell: 4.4, tris: 520, skin: b, of: 'glass', lay: r === 1 ? 'front' : undefined, prims: [form(capsule(A, [T[0], T[1] - 60, T[2] - 30], 26, 30), W), form(thorn([T[0], T[1] - 80, T[2] - 36], T, 31), { ...W, k: 0.012 })] });
  }

  /* ---------- a skirt that is open before her ---------- */
  const hem = (a) => 1385 + 150 * bump(a + 0.62, 0.22) + 76 * bump(a - 0.86, 0.26) + 26 * sin(a * 6), O0 = -0.34, O1 = 0.3;
  const sk = (u, a, out = 0) => gown(mix(830, hem(a > PI ? a - 2 * PI : a), u), a, out), sb = (u, a) => hung(mix(830, hem(a > PI ? a - 2 * PI : a), u), a);
  cloth({ name: 'skirt', of: 'glass', lay: 'front', nu: 26, na: 80, a0: O1, a1: 2 * PI + O0, P: (u, a) => sk(u, a), bone: sb });
  cloth({ name: 'lining', of: 'glass', facing: -1, nu: 12, na: 40, a0: O1, a1: 2 * PI + O0, P: (u, a) => sk(u, a, -7), bone: sb });
  for (const a of [O1, 2 * PI + O0]) tube('gold', Array.from({ length: 18 }, (_, i) => sk(i / 17, a, 4)), 5.5, (t) => sb(t, a), { k: 5 });
  tube('gold', Array.from({ length: 81 }, (_, i) => sk(1, mix(O1, 2 * PI + O0, i / 80), 2)), 5.5, (t) => sb(1, mix(O1, 2 * PI + O0, t)), { k: 4 });
  // leads up the back of it, where nobody painted any
  for (let i = 0; i < 9; i++) { const a = mix(1.7, 4.6, i / 8); tube('brass', Array.from({ length: 12 }, (_, j) => sk(0.04 + (j / 11) * 0.95, a, 4)), 4, (t) => sb(t, a), { k: 4 }); }
  for (const [a0, a1, y1, seed] of [[1.3, 2.4, 1480, 1], [2.2, 3.4, 1530, 2], [3.2, 4.3, 1510, 3], [4.1, 5.1, 1470, 4]])
    cloth({ name: 'under', of: 'rag', nu: 10, na: 7, a0, a1, P: (u, a) => gown(mix(900, y1, u), a, -34, 1), uv: (u, a) => [fro((a - a0) / (a1 - a0) + seed * 0.37), u], bone: (u, a) => hung(mix(900, y1, u), a) });

  /* ---------- wings ---------- */
  const { size, ...maps } = rig.maps;
  for (const [n, s] of [['L', 1], ['R', -1]]) for (const [of, a, b, x0, x1, arch, lead, spikes] of [
    ['wing', 'wa' + n, 'wb' + n, 340, 560, 1, [[1156, 556], [1220, 522], [1310, 512], [1425, 506], [1450, 460], [1462, 400], [1484, 352], [1530, 306], [1640, 262], [1800, 180], [1960, 116], [2130, 72]], [[1482, 330, 1532, 262], [1560, 296, 1534, 258], [1650, 262, 1710, 208], [1760, 206, 1818, 194], [1476, 378, 1432, 372]]],
    ['wing2', 'va' + n, 'vb' + n, 330, 560, 0.8, [[1150, 800], [1220, 792], [1300, 790], [1420, 766], [1520, 756], [1580, 764], [1650, 800], [1780, 880], [1900, 990], [2026, 1100]], [[1580, 756, 1530, 722], [1600, 760, 1684, 784], [1700, 830, 1792, 878]]],
  ]) {
    const [, , w, h, L, T] = maps[of], page = (X, Y) => { const x = X - rig.mid; return [s * x, Y, -84 - 0.42 * (x - 150) + 0.00016 * (x - 150) ** 2 * arch]; }, bone = (X) => two(a, b, step(x0, x1, X - rig.mid));
    for (const f of [1, -1]) cloth({ name: 'wing', of, facing: f * s, nu: 8, na: 14, a0: 0, a1: 1, P: (u, q) => { const p = page(L + q * w, T + u * h); return [p[0], p[1], p[2] + 9 * sin(u * 9 + q * 4) + f * 1.5]; }, uv: (u, q) => [q, u], bone: (u, q) => bone(L + q * w) });
    // its arm, in gold, and what stands on that
    const pts = curve(lead.map(([X, Y]) => { const p = page(X, Y); return [p[0], p[1], p[2] + 4]; }), 4), N = pts.length - 1;
    tube('gold', pts, pts.map((_, i) => 17 * (1 - 0.8 * (i / N)) + 2), (t) => bone(mix(lead[0][0], lead.at(-1)[0], t)), { k: 7 });
    for (const [X, Y, X1, Y1] of spikes) { const p = page(X, Y), q = page(X1, Y1), c = curve([p, p.map((v, k) => mix(v, q[k], 0.5) + (k === 1 ? 6 : k === 2 ? 14 : 0)), q], 3); tube('gold', c, [17, 16, 14, 11, 7, 4, 1], bone(X), { k: 6 }); }
    const k = page(...(of === 'wing' ? [1484, 352] : [1580, 766]));
    for (const [r, t] of [[27, 7], [13, 7]]) raw('gold', (m) => m.tube(Array.from({ length: 18 }, (_, i) => { const g = (i / 18) * 2 * PI; return S.at(k[0] + r * sin(g), k[1] + r * cos(g), k[2] + 14); }), t * S.K, 6, 0x808080, S.wt(bone(1484)), true));
    // ribs of lead across it
    for (const R of of === 'wing' ? [[[1500, 380], [1700, 330], [1940, 262], [2100, 252]], [[1490, 410], [1660, 400], [1860, 432], [2020, 436]], [[1470, 450], [1600, 500], [1740, 560], [1850, 584]], [[1440, 490], [1500, 560], [1570, 650]]] : [[[1590, 790], [1690, 900], [1790, 1010], [1880, 1140]], [[1540, 800], [1620, 920], [1690, 1030], [1750, 1130]], [[1470, 810], [1540, 920], [1600, 1010], [1630, 1080]]]) {
      const c = curve(R.map(([X, Y]) => { const p = page(X, Y); return [p[0], p[1], p[2] + 3]; }), 3);
      tube('brass', c, c.map((_, i) => 6 * (1 - 0.7 * (i / c.length))), (t) => bone(mix(R[0][0], R.at(-1)[0], t)), { k: 4 });
    }
  }

  /* ---------- the last of the window, still in the air ---------- */
  for (let i = 0; i < 26; i++) {
    const a = i * 2.399, r = 420 + 260 * abs(sin(i * 5.3)), y = 260 + ((i * 397) % 1050), c = [r * sin(a), y, r * cos(a)], l = 26 + 34 * abs(sin(i * 2.7)), t = i * 1.3, d = [sin(t) * 0.6, cos(t) * 0.8, 0.4 * sin(t * 2)], p = (k) => c.map((v, j) => v + d[j] * l * k);
    raw('shard', (m) => m.tube([p(-1), p(-0.15), p(1.2)].map((q) => S.at(...q)), [0.5, l * 0.42, 0.5].map((v) => v * S.K), 3, 0x808080, [[rig.BONES['q' + (i % 4)], 1]]));
  }
  return S.parts;
}
await sculpted(import.meta.url, 'soloist', { main: make });
