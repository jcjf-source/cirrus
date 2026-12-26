// The bones of the locals: enemies who belong to one realm, standing as they are painted in concept-art/enemies/turnarounds. Joints are written in
// the painting's own pixels: [out from the middle, down the page, across the picture of the side]. Shared by js/locals.js and the scripts that
// sculpt them (tools/locals.mjs). They stand and move as everybody with hands does (js/host.js).
import { BONES as HOST, FRAMES as BASE } from './hostrig.js';

const { hypot, sin, cos } = Math;
const unit = (v) => { const l = hypot(...v) || 1; return v.map((q) => q / l); },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  minus = (a, b) => a.map((v, i) => v - b[i]),
  far = (a, b) => hypot(...minus(a, b)),
  flat = (o) => ({ o, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }),
  // Y along y, Z as near z as it can be
  frame = (o, y, z) => {
    const k = y[0] * z[0] + y[1] * z[1] + y[2] * z[2], f = unit(z.map((v, i) => v - y[i] * k));
    return { o, x: cross(y, f), y, z: f };
  };

// K: metres to a pixel, before js/locals.js makes them larger. front, side, back: the pixel their middle lies on in each view.
// more: bones besides a host's, and hang: what they hang from
export const RIGS = {
  keeper: {
    K: 0.002, floor: 1340, front: 476.5, side: 1105, back: 1757.5,
    hips: 770, waist: 715, neck: 395,
    arm: [[178, 470, 1090], [278, 652, 1070], [366, 785, 1140]], palm: 66,
    leg: [[108, 850, 1115], [132, 1085, 1108], [136, 1282, 1072]], toe: 0.15, wide: 0.27,
    skirt: { front: [800, 1240], back: [790, 985] },
    gear: [0, 1072, 1455],
    more: { cape: [100, 450, 955], train: [100, 610, 945], water: [0, 1100, 1455] },
    hang: { water: 'gear' },
  },
  // cape and train: the chain that hangs from the block on his shoulder. gear: where he grips his lance
  mason: {
    K: 0.002, floor: 1455, front: 528, side: 1250, back: 2028,
    hips: 850, waist: 790, neck: 440,
    arm: [[212, 500, 1218], [312, 688, 1206], [390, 862, 1290]], palm: 68,
    leg: [[112, 930, 1268], [130, 1148, 1262], [147, 1385, 1228]], toe: 0.18, wide: 0.27,
    skirt: { front: [850, 1395], back: [845, 1150] },
    gear: [-560, 1000, 1250],
    more: { cape: [237, 480, 1415], train: [237, 610, 1415] },
  },
  // cape and train: the stoles down his back. slR, slL: his wide sleeves, from the elbow
  usher: {
    K: 0.002, floor: 1467, front: 594, side: 1430, back: 2026,
    hips: 770, waist: 715, neck: 392,
    arm: [[122, 445, 1392], [236, 618, 1372], [331, 782, 1452]], palm: 56,
    leg: [[66, 860, 1428], [80, 1140, 1440], [100, 1412, 1472]], toe: 0.08, wide: 0.19,
    skirt: { front: [752, 1520], back: [750, 1320] },
    gear: [-470, 760, 1560],
    more: { cape: [0, 490, 1304], train: [0, 750, 1286], slR: [-236, 618, 1372], slL: [236, 618, 1372] },
    hang: { slR: 'torso', slL: 'torso' },
  },
  // tail: the long end of his skirt, on his right. ragR, ragL: the rags round his forearm and over his arm. crown: it is only there when he calls
  runner: {
    K: 0.002, floor: 1455, front: 616, side: 1560, back: 2100,
    hips: 760, waist: 690, neck: 375,
    arm: [[158, 440, 1543], [238, 600, 1527], [318, 770, 1587]], palm: 50,
    leg: [[84, 800, 1565], [108, 1080, 1558], [122, 1393, 1525]], toe: 0.24, wide: 0.24,
    skirt: { front: [752, 1665], back: [750, 1475] },
    more: { cage: [0, 365, 1470], bird: [0, 520, 1350], tail: [-150, 900, 1490], ragR: [-318, 715, 1580], ragL: [245, 575, 1495], crown: [0, 100, 1560] },
    hang: { cage: 'torso', bird: 'cage', crown: 'torso', tail: 'hips', ragR: 'torso', ragL: 'torso' },
  },
  // hoop: the ring of thorns behind his left shoulder. gear: the dibber in his right hand, point upward; the one in his left goes with the hand
  gardener: {
    K: 0.002, floor: 1466, front: 590, side: 1315, back: 2026,
    hips: 745, waist: 650, neck: 335,
    arm: [[165, 420, 1283], [243, 587, 1252], [350, 758, 1309]], palm: 56,
    leg: [[88, 775, 1318], [106, 1085, 1300], [112, 1400, 1267]], toe: 0.12, wide: 0.24,
    skirt: { front: [660, 1425], back: [660, 1212] },
    gear: [-560, 900, 1315],
    more: { hoop: [60, 425, 1200] },
    hang: { hoop: 'torso' },
  },
  // an egg of marble that opens like an eyelid, the upper half (jaw) over the lower, about the middle of it. pU, pD: the petals round the pear, to the
  // right and left; r0a: a root where it leaves him, r0b: where it reaches the ground
  maw: (() => {
    const turn = [-14, -52, -97, -132, -167, 162, 128, 94, 50], bones = { ground: [0, 1132, 1387], egg: [0, 1060, 1387, 'ground'], jaw: [0, 760, 1387, 'egg'], pear: [-14, 850, 1490, 'egg'], pUR: [40, 690, 1440, 'egg'], pUL: [-50, 710, 1440, 'egg'], pDL: [-70, 890, 1500, 'egg'], pDR: [60, 890, 1500, 'egg'] };
    turn.forEach((d, i) => {
      const a = (d * Math.PI) / 180, p = (r, y) => [r * sin(a), y, 1387 + r * cos(a)];
      bones[`r${i}a`] = [...p(200, 1060), 'ground'];
      bones[`r${i}b`] = [...p(395, 1040), `r${i}a`];
    });
    return { K: 0.0027, floor: 1132, front: 494, side: 1387, back: 2230, turn, bones };
  })(),
  // the Grafting Hart: his joints down the middle, then each leg from the top (f before, h behind), then what hangs from his antlers.
  // cradle: between his antlers, where a graft of somebody else's would sit
  graft: {
    K: 0.003, floor: 1363, front: 1434, side: 420, back: 2257,
    bones: {
      hips: [0, 880, 210], loin: [0, 880, 340, 'hips'], chest: [0, 880, 500, 'loin'],
      n1: [0, 850, 684, 'chest'], n2: [0, 790, 742, 'n1'], n3: [0, 735, 792, 'n2'], head: [0, 690, 840, 'n3'], jaw: [0, 744, 896, 'head'],
      earR: [-62, 634, 816, 'head'], earL: [62, 634, 816, 'head'], tail: [0, 800, 122, 'hips'],
      sfR: [-86, 930, 606, 'chest'], kfR: [-73, 1172, 604, 'sfR'], ffR: [-76, 1300, 604, 'kfR'], sfL: [86, 930, 606, 'chest'], kfL: [73, 1172, 604, 'sfL'], ffL: [76, 1300, 604, 'kfL'],
      shR: [-80, 880, 205, 'hips'], khR: [-86, 1010, 258, 'shR'], chR: [-75, 1118, 132, 'khR'], fhR: [-79, 1300, 156, 'chR'],
      shL: [80, 880, 205, 'hips'], khL: [86, 1010, 258, 'shL'], chL: [75, 1118, 132, 'khL'], fhL: [79, 1300, 156, 'chL'],
      mane: [0, 860, 780, 'n1'], a1: [168, 398, 785, 'head'], a2: [214, 572, 912, 'head'], a3: [303, 492, 890, 'head'], a4: [334, 340, 780, 'head'],
      d1: [-238, 536, 746, 'head'], d2: [-364, 440, 486, 'head'], d3: [109, 588, 957, 'head'], d4: [-175, 250, 692, 'head'], cradle: [0, 420, 760, 'head'],
    },
  },
  // a small winged statue, and the pear he carries: it was sculpted standing on its own beside him. fly: the flies about it
  cherub: {
    K: 0.0014, floor: 1412, front: 486, side: 1190, back: 1832,
    leg: [[88, 945, 1180], [90, 1132, 1200], [92, 1335, 1168]],
    bones: {
      root: [0, 880, 1200], chest: [0, 730, 1195, 'root'], head: [0, 520, 1190, 'chest'],
      uaR: [-125, 590, 1168, 'chest'], laR: [-218, 712, 1168, 'chest'], haR: [-311, 822, 1208, 'chest'], uaL: [125, 590, 1168, 'chest'], laL: [218, 712, 1168, 'chest'], haL: [311, 822, 1208, 'chest'],
      thR: [-88, 945, 1180, 'root'], snR: [-90, 1132, 1200, 'thR'], ftR: [-92, 1335, 1168, 'snR'], thL: [88, 945, 1180, 'root'], snL: [90, 1132, 1200, 'thL'], ftL: [92, 1335, 1168, 'snL'],
      wiR: [-46, 565, 1080, 'chest'], wjR: [-150, 500, 1022, 'wiR'], wiL: [46, 565, 1080, 'chest'], wjL: [150, 500, 1022, 'wiL'],
      pear: [760, 1412, 1190],
      fly0: [480, 640, 1300], fly1: [580, 640, 1300], fly2: [680, 640, 1300], fly3: [780, 640, 1300], fly4: [880, 640, 1300],
    },
  },
};

// The Guest Beneath the Table (js/boss_banquet.js): a table on eight arms, 1 the nearest its mouth and 4 the last. u, f, h, k: upper arm, forearm, hand, fingers
{
  const arms = [
    [[185, 865, 1480], [304, 955, 1492], [300, 1092, 1612], [304, 1124, 1672]], [[125, 925, 1365], [178, 1042, 1338], [128, 1108, 1400], [120, 1130, 1440]],
    [[185, 945, 1290], [300, 896, 1226], [342, 1078, 1186], [372, 1118, 1172]], [[110, 950, 1140], [215, 897, 1070], [255, 1078, 1025], [262, 1118, 998]],
  ], bones = {
    hull: [0, 880, 1360, null], table: [0, 740, 1360, 'hull'], snout: [0, 790, 1585, 'table'], jaw: [0, 880, 1585, 'hull'], lamp: [0, 925, 1640, 'jaw'], food: [0, 562, 1360, 'table'],
    cdA: [139, 562, 1498, 'table'], cdB: [-137, 562, 1173, 'table'], clF: [0, 575, 1700, 'table'], clB: [0, 575, 1020, 'table'], clL: [238, 575, 1360, 'table'], clR: [-238, 575, 1360, 'table'], belly: [0, 1000, 1360, 'hull'],
  };
  for (const [n, s] of [['L', 1], ['R', -1]]) {
    const at = ([q, y, z], up) => [q * s, y, z, up];
    Object.assign(bones, { ['wa' + n]: at([248, 648, 1240], 'table'), ['wb' + n]: at([340, 625, 1115], 'wa' + n), ['ws' + n]: at([205, 726, 1440], 'table'), ['ch' + n]: at([140, 860, 1545], 'hull') });
    arms.forEach(([S, E, W, F], i) => Object.assign(bones, { ['u' + (i + 1) + n]: at(S, 'hull'), ['f' + (i + 1) + n]: at(E, 'u' + (i + 1) + n), ['h' + (i + 1) + n]: at(W, null), ['k' + (i + 1) + n]: at(F, 'h' + (i + 1) + n) }));
  }
  bones.apron = [0, 561, 1716, 'table']; // the cloth before its mouth, while it is only a table. Last, so that no other is counted anew
  RIGS.banquet = { K: 0.0042, floor: 1157, front: 469, side: 1360, back: 2258, bones, arms };
}

// a boss of the Painted Orchards, built as the locals are (js/boss_gleaner.js). pack: the basket on his back, from where its straps hold it; heap: the fruit
// in it; lid: of the basket that is his head; rag: what hangs from his shawl; tie: the ends of the rope. gear: his scythe, where his right hand holds it
RIGS.gleaner = {
  K: 0.002, floor: 1470, front: 500, side: 1215, back: 1884,
  hips: 790, waist: 690, neck: 420,
  arm: [[168, 462, 1222], [241, 638, 1180], [333, 808, 1258]], palm: 58,
  leg: [[101, 832, 1228], [110, 1108, 1236], [115, 1398, 1184]], toe: 0.2, wide: 0.22,
  skirt: { front: [705, 1300], back: [705, 1130] },
  gear: [-560, 620, 1215],
  more: { pack: [0, 385, 1160], heap: [0, 392, 1050], lid: [0, 134, 1268], rag: [-130, 590, 1310], tie: [0, 512, 938] },
  hang: { pack: 'torso', heap: 'pack', lid: 'head', rag: 'torso', tie: 'pack' },
};

const made = {};
// one with no hands has bones of its own (js/creature.js), all of them straight as it was sculpted
function own(R, name) {
  const at = ([x, y, z], s = 1) => [x * R.K * s, (R.floor - y) * R.K, (z - R.side) * R.K], names = Object.keys(R.bones);
  return { ...R, name, at, BONES: Object.fromEntries(names.map((n, i) => [n, i])), FRAMES: names.map((n) => flat(at(R.bones[n]))), parent: Object.fromEntries(names.map((n) => [n, R.bones[n][3]])) };
}
export function rigOf(name) {
  if (made[name]) return made[name];
  const R = RIGS[name];
  if (R.bones) return (made[name] = own(R, name));
  const { K } = R, BONES = { ...HOST }, FRAMES = [...BASE],
    at = ([x, y, z], s = 1) => [x * K * s, (R.floor - y) * K, (z - R.side) * K],
    put = (n, f) => (n in BONES ? (FRAMES[BONES[n]] = f) : ((BONES[n] = FRAMES.length), FRAMES.push(f))),
    hip = (R.floor - R.hips) * K, waist = (R.floor - R.waist) * K,
    [S, E, W] = R.arm.map((p) => at(p)), [L, N, A] = R.leg.map((p) => at(p)),
    SIZE = {
      hip, waist: waist - hip, neck: (R.waist - R.neck) * K,
      shR: [-S[0], S[1] - waist, S[2]], shL: [S[0], S[1] - waist, S[2]],
      arm: far(S, E), fore: far(E, W), palm: R.palm * K,
      thigh: far(L, N), shin: far(N, A), hipX: L[0], hipY: L[1] - hip, ankle: A[1], give: 0.24, toe: R.toe, wide: R.wide,
    };
  put('hips', flat([0, hip, 0]));
  put('torso', flat([0, waist, 0]));
  put('head', flat([0, (R.floor - R.neck) * K, 0]));
  for (const [n, s] of [['R', -1], ['L', 1]]) {
    // an arm hangs along its own -Y and folds towards its own +Z. The hand: Y runs up the hilt, Z from the wrist to the knuckles
    const [a, b, c] = R.arm.map((p) => at(p, s)), want = [-s * 0.5, 0.1, 0.85],
      up = frame(a, unit(minus(a, b)), want), low = frame(b, unit(minus(b, c)), want), d = low.y.map((v) => -v),
      [h, k, f] = R.leg.map((p) => at(p, s)), t = R.toe;
    put('sh' + n, up);
    put('ua' + n, up);
    put('la' + n, low);
    put('ha' + n, { o: c.map((v, i) => v + d[i] * R.palm * K), y: low.z, z: d, x: cross(low.z, d) });
    put('th' + n, frame(h, unit(minus(h, k)), [0, 0, 1]));
    put('sn' + n, frame(k, unit(minus(k, f)), [0, 0, 1]));
    put('ft' + n, { o: f, x: [cos(t), 0, -s * sin(t)], y: [0, 1, 0], z: [s * sin(t), 0, cos(t)] });
    put('sk' + n, flat(h));
  }
  for (const k of ['front', 'back']) put(k, flat(at([0, ...R.skirt[k]])));
  if (R.gear) put('gear', flat(at(R.gear)));
  if (R.shield) put('shield', flat(at(R.shield)));
  for (const n in R.more) put(n, flat(at(R.more[n])));
  return (made[name] = { ...R, name, BONES, FRAMES, SIZE, at });
}
