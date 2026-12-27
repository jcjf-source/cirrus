// The Choir Stall of the Choir Stair, after its turnaround: a carved pew with five faces that sing, on four clawed legs. Run tools/pages.py stall first.
// Writes js/mesh/foe_stall.js. Most of it is boxes: the carving is the painter's.
import { sculptLocal, curve, loft, line, step, mix, clamp, bump, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';
import { kit, fold, HOT, WARM } from './mobkit.mjs';

function make(S) {
  const { rig, form, cloth, lathe, bar } = S, { main, glow, add, same, stuff, candle, plate, slab, links, lit, flame } = kit(S), C = rig.front, B = rig.back, W = 'body',
    wood = stuff('wood', 80), gold = stuff('gold', 60), horn = stuff('horn', 40), toe = stuff('toe', 60), niche = stuff('niche', 60);

  /* ---------- the pew ---------- */
  const plain = (x, y, z, n, as) => as;
  slab({ box: [-346, 346, 798, 968, 314, 432], bone: W, art: plain }); // its back, down to the seat
  slab({ box: [-352, 352, 968, 1003, 308, 612], bone: W, art: plain }); // the frame
  slab({ box: [-334, 334, 952, 970, 430, 606], bone: W, art: (x, y, z, n, as) => ({ ...as, f: [as.f[0], mix(956, 990, (y - 952) / 18)] }), top: 'wood' }); // the seat
  slab({ box: [-360, 360, 764, 799, 302, 474], bone: W, art: plain }); // the shelf over it
  slab({ box: [-322, 322, 480, 766, 318, 344], bone: W, art: (x, y, z, n, as) => (n[2] > 0.5 ? niche(x, y, z, n) : as) }); // the wall behind the faces
  slab({ box: [-330, 330, 1003, 1040, 330, 350], bone: W, art: (x, y, z, n) => wood(x, y, z, n) });
  // arms: a scroll at each, and one between every two seats
  const arm = [[430, 799], [488, 799], [498, 828], [522, 858], [560, 868], [592, 862], [616, 872], [618, 894], [596, 904], [592, 920], [612, 948], [618, 968], [430, 968]];
  for (const x of [-354, -135, 104, 326]) for (const s of SIDES) if (s > 0 ? x > -200 : x < 200) plate({ name: 'arm', outline: arm, mid: [508, 905], rings: 1, thick: abs(x) > 300 ? 28 : 14, at: (z, y) => [x + 14 + s * 14, y, z], bone: W, art: (z, y) => same('side', [z, y]), rear: (z, y) => same('side', [z, y]), edge: (px, y, z, n, as) => ({ f: as.f, s: [clamp(z, 440, 600), y], sv: 'side' }) });
  for (const s of SIDES) {
    slab({ box: s < 0 ? [-360, -322, 764, 799, 470, 586] : [322, 360, 764, 799, 470, 586], bone: W, art: plain });
    // the tower at each end
    const q = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    slab({ box: [...q(306, 348), 576, 766, 316, 430], bone: W, art: plain });
    plate({ name: 'gable', outline: [[306, 580], [306, 566], [368, 482], [434, 566], [434, 580]], mid: [368, 560], rings: 1, thick: 44, at: (z, y) => [s > 0 ? 306 : -350, y, z], edge: (x, y, z, n) => wood(x, y, z, n), bone: W, art: (z, y) => same('side', [z, y]), rear: (z, y) => same('side', [z, y]) });
    slab({ box: [...q(312, 344), 400, 560, 350, 392], bone: W, art: (x, y, z, n, as) => ({ f: as.f, view: 'crestF', b: as.b, bv: 'crestB', s: [z, clamp(y, 490, 560) + 0], sv: 'side' }) });
    main.push(lathe({ name: 'spire', o: [s * 328, 402, 371], dir: [0, -1, 0], n: 4, bone: W, art: wood, profile: [[0, 26], [6, 27], [10, 22], [92, 6], [96, 11], [102, 11], [106, 5], [118, 0]] }));
    for (const [y, z] of [[420, 322], [420, 420]]) main.push(lathe({ name: 'spire', o: [s * 328, 572, z], dir: [0, -1, 0], n: 4, bone: W, art: wood, profile: [[0, 14], [y === 420 ? 78 : 60, 14], [80, 18], [86, 12], [146, 2], [150, 5], [158, 0]] }));
    // the frame that the legs are hung on
    plate({ name: 'frame', outline: [[318, 1003], [606, 1003], [600, 1050], [584, 1140], [566, 1150], [548, 1092], [518, 1070], [500, 1044], [462, 1024], [424, 1046], [404, 1096], [384, 1140], [358, 1106], [328, 1060]], mid: [462, 1008], rings: 1, thick: 26, at: (z, y) => [s > 0 ? 320 : -346, y, z], edge: (x, y, z, n) => wood(x, y, z, n), bone: W, art: (z, y) => same('side', [z, y]), rear: (z, y) => same('side', [z, y]) });
  }
  // the middle gable, and the roof behind it
  for (const s of SIDES) plate({ name: 'roof', outline: [[336, 288], [404, 288], [404, 476], [336, 476]], mid: [370, 380], rings: 1, thick: 6, at: (z, y) => [s * ((y - 288) / 188) * 62, y, z], bone: W, art: (z, y) => stuff('plank', 110)(z, y, 0, [0, 0, 1]), rear: 'wood' });
  slab({ box: [-322, 322, 474, 484, 330, 424], bone: W, art: wood });
  const crest = (view, z, F, l, r, out) => main.push(cloth({ name: 'crest', nu: 1, nv: 1, out, P: (u, v) => [mix(l, r, v), mix(206, 639, u), z], bone: () => ({ body: 1 }), art: (x, y) => same(view, [F(x), y]) }));
  crest('crestF', 424, (x) => C + x, -350, 350, 1);
  crest('crestB', 314, (x) => B - x, -352, 350, -1);
  // columns before the faces, with a pinnacle over each
  for (const [x, tall] of [[-299, 0], [-192, 1], [-73, 2], [74, 2], [192, 1], [297, 0]]) {
    main.push(lathe({ name: 'column', o: [x, 766, 416], dir: [0, -1, 0], n: 8, bone: W, profile: [[0, 14], [12, 14], [14, 11], [18, 9], [116, 8], [120, 12], [126, 11], [142, 16], [146, 16]], art: (px, y, z, n, as) => ({ f: as.f, s: wood(px, y, z, n).f, sv: 'wood' }) }));
    if (tall) main.push(lathe({ name: 'pier', o: [x, 620, 418], dir: [0, -1, 0], n: 4, bone: W, art: wood, profile: tall > 1 ? [[0, 14], [215, 13], [218, 17], [224, 12], [300, 2], [304, 5], [312, 0]] : [[0, 13], [135, 12], [138, 16], [144, 10], [204, 2], [208, 4], [214, 0]] }));
  }

  /* ---------- the five who sing ---------- */
  for (const [x, y, k] of [[-248, 693, 0.86], [-137, 693, 0.86], [1, 666, 1.12], [133, 693, 0.86], [250, 693, 0.86]]) {
    const f = (u) => u / k;
    add({ name: 'face', box: [x - 52 * k, x + 52 * k, y - 58 * k, y + 76 * k, 340, 440], cell: 4.6, tris: 300, skin: W, art: (X, Y, Z, n, as) => ({ f: as.f, s: [C + X, Y], sv: 'front' }), prims: [
      form((X, Y, Z) => { const a = f(X - x), b = f(Y - y), c = f(Z - 372); return max((hypot(a / 33, b / 45, c / 42) - 1) * 33 * k, -((hypot(a / 9, (b - 20) / 13) - 1) * 9 * k + 24 * step(30, 26, c))); }),
      form((X, Y, Z) => { const a = f(X - x), b = f(Y - y); return (hypot(a / 6, (b - 2) / 13, f(Z - 412) / 9) - 1) * 6 * k; }, { k: 0.008 }),
      form((X, Y, Z) => { const a = f(X - x), b = f(Y - y); return max((hypot(a / 48, (b - 34) / 36, f(Z - 362) / 30) - 1) * 34 * k, (12 - b) * k); }, { k: 0.01 }),
    ] });
    // what burns in the mouth, when they sing
    lit((v, t) => { const n = 7, r = 10 * k, o = v([x, y + 20 * k, 372 + 36 * k], HOT, 'sing'), g = Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI; return v([x + r * cos(a), y + 20 * k + r * 1.4 * sin(a), 372 + 38 * k], WARM, 'sing'); }); for (let i = 0; i < n; i++) t(o, g[(i + 1) % n], g[i]); }, 'mouth', true);
  }
  for (const [x, h] of [[-34, 56], [-16, 78], [2, 92], [20, 80], [36, 54]]) flame([x, 634, 362], h, 'sing', 9);

  /* ---------- what hangs, and what stands on it ---------- */
  for (const [l, r, y1] of [[-306, -136, 1142], [-94, 96, 1255], [144, 328, 1114]]) main.push(cloth({ name: 'drape', nu: 5, nv: 5, out: 1, P: (u, v) => [mix(l, r, v), mix(988, y1, u), 604 - 10 * sin(v * PI) * u + 4 * sin(v * 14) * u], bone: (u) => ({ body: 1 - step(0, 0.3, u), drape: step(0, 0.3, u) }), art: (x, y) => same('drape', [C + x, y]) }));
  for (const [x, z, b] of [[-150, 470, 'c1'], [160, 470, 'c2']]) {
    main.push(lathe({ name: 'censer', o: [x, 1106, z], dir: [0, 1, 0], n: 10, bone: b, art: gold, profile: [[0, 0], [2, 5], [10, 7], [14, 13], [26, 15], [40, 22], [46, 28], [60, 37], [66, 41], [72, 41], [78, 37], [96, 27], [106, 13], [112, 9], [120, 16], [126, 24], [132, 24], [133, 0]] }));
    for (let i = 0; i < 3; i++) { const a = (i / 3) * 2 * PI + 0.4; links([x, 1020, z], [x + 38 * cos(a), 1174, z + 38 * sin(a)], b, { l: 13, art: 'gold' }); }
    main.push(bar({ name: 'hook', pts: S.hoop([x, 1012, z], [0, 0, 1], 10, 7), r: 2.6, n: 3, close: true, bone: b, art: gold }));
  }
  for (const [x, z, h, r] of [[-244, 372, 58, 13], [-196, 366, 34, 10], [192, 366, 34, 10], [242, 372, 58, 13]]) candle({ at: [x, 476, z], h, r, bone: W, seed: x + 400, drips: 3, run: 30, away: [0, 0, 1] });
  for (const s of SIDES) for (const [z, h, r] of [[454, 50, 12], [486, 26, 10], [540, 46, 11], [568, 20, 9]]) candle({ at: [s * 340, 766, z], h, r, bone: W, seed: z + s, drips: 3, run: 36, away: [s, 0, 0] });

  /* ---------- legs: the hind ones are the fore ones turned about ---------- */
  for (const s of SIDES) for (const [F, d] of [['F', 1], ['H', -1]]) {
    const n = F + LR(s), [hz, kz, az] = d > 0 ? [562, 690, 722] : [360, 232, 200], u = (z) => (d > 0 ? z : 562 + 360 - z), Z = (z) => (d > 0 ? z : 922 - z), hy = 1127, ky = 1062, ay = 1272,
      art = (x, y, z, nn) => ({ f: d > 0 ? [974 - (abs(x) - 371) * 0.95, clamp(y, 1040, 1352)] : [1977 - (abs(x) - 371) * 0.95, clamp(y, 1040, 1352)], view: d > 0 ? 'legF' : 'legB', b: d < 0 ? [1977 - (abs(x) - 371) * 0.95, clamp(y, 1040, 1352)] : [974 - (abs(x) - 371) * 0.95, clamp(y, 1040, 1352)], bv: d < 0 ? 'legB' : 'legF', s: [u(z), y], sv: 'legS', shine: 0.2 }),
      disc = (y, z, r, bone, w = 34) => main.push(lathe({ name: 'joint', o: [s * (371 - w), y, z], dir: [s, 0, 0], n: 12, bone, profile: [[0, 0], [1, r * 0.8], [6, r], [2 * w - 6, r], [2 * w, r * 0.82], [2 * w + 1, 0]], art: (x, Y, zz, nn) => (abs(nn[0]) > 0.6 ? same('legS', [clamp(u(zz), 604, 870), Y], { shine: 0.4 }) : horn(x, Y, zz, nn)) }));
    const A = [hy, 562], K = [ky, 690], seg = (y, z, [y0, z0], [y1, z1]) => { const e = y1 - y0, g = z1 - z0, t = clamp(((y - y0) * e + (z - z0) * g) / (e * e + g * g)); return [t, hypot(y - y0 - t * e, z - z0 - t * g)]; };
    add({ name: 'femur', side: s, box: [334, 410, 1010, 1172, min(Z(545), Z(716)), max(Z(545), Z(716))], cell: 5.4, tris: 300, skin: 'h' + n, art, prims: [form((q, y, zz) => { const z = u(zz), [t, r] = seg(y, z, [1124, 566], [1056, 690]), up = y - mix(1124, 1056, t) < 0; return (hypot(r / (up ? mix(24, 30, t) : 27), (q - 366) / (up ? 27 : 21)) - 1) * 24; }, { side: s })] });
    disc(hy, hz, 27, 'h' + n, 38); disc(ky, kz, 26, 'k' + n, 36);
    const shin = loft([[1040, 0, 30, 690, 742], [1070, 0, 40, 688, 748], [1100, 0, 42, 684, 748], [1140, 0, 38, 680, 744], [1190, 0, 28, 694, 742], [1235, 0, 28, 698, 746], [1262, 0, 33, 696, 754]], { fat: 2.1 });
    add({ name: 'shin', side: s, box: [322, 422, 1036, 1268, min(Z(670), Z(764)), max(Z(670), Z(764))], cell: 5.6, tris: 460, skin: 'k' + n, art, prims: [form((q, y, zz) => max(shin(abs(q - 371), y, u(zz)) + 0.1 * abs(q - 371), 1040 + 0.35 * abs(q - 371) - y, y - 1264), { side: s })] });
    main.push(bar({ name: 'horn', pts: [[s * 371, 1048, Z(694)], [s * 372, 1022, Z(704)], [s * 372, 1000, Z(708)], [s * 371, 976, Z(702)]], r: [19, 15, 9, 0.6], n: 6, bone: 'k' + n, art: horn }));
    main.push(lathe({ name: 'ankle', o: [s * 372, 1252, Z(722)], dir: [0, 1, 0], n: 8, bone: 'a' + n, art: horn, profile: [[0, 16], [14, 23], [28, 20], [34, 24]] }));
    main.push(lathe({ name: 'heel', o: [s * 372, 1276, Z(724)], dir: [0, 1, 0], n: 8, bone: 'a' + n, art: toe, profile: [[0, 24], [10, 30], [40, 36], [58, 34], [72, 0]] }));
    for (const [t, l] of [[0, 1], [0.78, 0.94], [-0.78, 0.94], [PI, 0.7]]) {
      const c = cos(t), i = sin(t), P = (r, h) => [s * 372 + i * r * l, 1350 - h, Z(724 + c * r * l)];
      main.push(bar({ name: 'toe', pts: curve([P(8, 52), P(38, 44), P(66, 30), P(80, 30), P(98, 24)], 2), r: [24, 23, 21, 18, 19, 22, 20, 17, 13], n: 6, bone: 'a' + n, art: toe }));
      main.push(bar({ name: 'claw', pts: [P(90, 26), P(108, 34), P(126, 24), P(138, 2)], r: [14, 13, 9, 0.6], n: 5, bone: 'a' + n, art: horn }));
    }
  }
  return { main, glow };
}
await sculptLocal(import.meta.url, 'stall', make, { shadow: 700, low: { center: [0, 1.15, 0] } });
