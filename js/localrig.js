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
  // the Thousand Lamps. gear: the vat, from the middle of it; he has both arms round it. lid: the wax in it; lamp1, lamp2: the lanterns under his cage
  porter: {
    K: 0.002, floor: 1325, front: 388, side: 1085, back: 1696,
    hips: 860, waist: 800, neck: 500,
    arm: [[172, 520, 1095], [248, 692, 1045], [294, 842, 1096]], palm: 62,
    leg: [[86, 900, 1085], [112, 1048, 1118], [114, 1262, 1050]], toe: 0.36, wide: 0.27,
    skirt: { front: [800, 1210], back: [800, 985] },
    gear: [0, 1010, 1500],
    more: { cage: [0, 640, 1040], lamp1: [-104, 742, 905], lamp2: [-60, 580, 830], lid: [0, 900, 1500] },
    hang: { cage: 'torso', lamp1: 'cage', lamp2: 'cage', lid: 'gear' },
  },
  // spool: the drum of wick on his back, which turns as he pays it out; end: the loose end of it. gear: his lighter
  wickrunner: {
    K: 0.002, floor: 1475, front: 518, side: 1385, back: 2072,
    hips: 800, waist: 740, neck: 430,
    arm: [[156, 430, 1395], [256, 625, 1378], [338, 795, 1462]], palm: 50,
    leg: [[82, 840, 1385], [126, 1110, 1402], [135, 1405, 1322]], toe: 0.3, wide: 0.25,
    skirt: { front: [770, 1470], back: [770, 1275] },
    gear: [-560, 800, 1500],
    more: { spool: [0, 397, 1118], end: [-113, 540, 1000] },
    hang: { spool: 'torso', end: 'torso' },
  },
  // gear: where he grips his mace; shield: the boss of his shield
  waxknight: {
    K: 0.002, floor: 1455, front: 518, side: 1165, back: 1824,
    hips: 800, waist: 725, neck: 410,
    arm: [[205, 440, 1118], [280, 622, 1112], [352, 778, 1168]], palm: 60,
    leg: [[95, 880, 1170], [143, 1102, 1182], [155, 1392, 1128]], toe: 0.2, wide: 0.28,
    skirt: { front: [850, 1295], back: [800, 1045] },
    gear: [-560, 1290, 1165],
    more: { shield: [600, 1160, 1165] },
    hang: { shield: 'torso' },
  },
  // pack: what hangs from the rim of his basket; lamp: the one on a chain at his elbow. gear: the flame he has stolen
  lampthief: {
    K: 0.002, floor: 1434, front: 487, side: 1320, back: 1981,
    hips: 790, waist: 720, neck: 400,
    arm: [[162, 438, 1308], [270, 628, 1286], [378, 784, 1396]], palm: 55,
    leg: [[86, 860, 1318], [148, 1100, 1322], [156, 1350, 1256]], toe: 0.3, wide: 0.25,
    skirt: { front: [790, 1425], back: [790, 1205] },
    gear: [-560, 1000, 1320],
    more: { pack: [0, 432, 1100], lamp: [-255, 700, 1330] },
    hang: { pack: 'torso', lamp: 'torso' },
  },
  // slR, slL: what droops of the sleeves. f1 to f3: the fingers he counts on, g1 to g3: what lights up on them. gear: his tuning fork
  prefect: {
    K: 0.002, floor: 1476, front: 505, side: 1435, back: 2223,
    hips: 800, waist: 745, neck: 450,
    arm: [[142, 548, 1392], [246, 708, 1368], [322, 818, 1402]], palm: 52,
    leg: [[66, 880, 1435], [84, 1160, 1446], [95, 1424, 1432]], toe: 0.1, wide: 0.2,
    skirt: { front: [800, 1530], back: [800, 1300] },
    gear: [-560, 1060, 1435],
    more: { slR: [-246, 700, 1368], slL: [246, 700, 1368], f1: [368, 880, 1448], f2: [374, 884, 1426], f3: [372, 882, 1404], g1: [368, 880, 1448], g2: [374, 884, 1426], g3: [372, 882, 1404] },
    hang: { slR: 'torso', slL: 'torso', f1: 'torso', f2: 'torso', f3: 'torso', g1: 'f1', g2: 'f2', g3: 'f3' },
  },
  // it floats, and has no legs to speak of. wi, wj: its wings. gear: the sheet between its hands, and flash what lights up on it
  page: {
    K: 0.002, floor: 1455, front: 537, side: 1330, back: 1960,
    hips: 780, waist: 720, neck: 420,
    arm: [[126, 492, 1322], [226, 640, 1306], [302, 746, 1352]], palm: 50,
    leg: [[60, 860, 1330], [66, 1130, 1335], [70, 1380, 1300]], toe: 0.1, wide: 0.12,
    skirt: { front: [790, 1425], back: [790, 1235] },
    gear: [-620, 900, 1330],
    more: { slR: [-226, 640, 1306], slL: [226, 640, 1306], wiR: [-62, 450, 1216], wjR: [-160, 380, 1172], wiL: [62, 450, 1216], wjL: [160, 380, 1172], halo: [0, 250, 1286], flash: [-620, 900, 1330] },
    hang: { slR: 'torso', slL: 'torso', halo: 'head', flash: 'gear' },
  },
  // gear: where it grips the cord; r1 to r3: the cord; bell: the ring of the bell at the end of it. cape and train: its rag of a cape
  imp: {
    K: 0.002, floor: 1456, front: 582, side: 1318, back: 1990,
    hips: 820, waist: 760, neck: 455,
    arm: [[178, 536, 1268], [244, 690, 1244], [348, 850, 1320]], palm: 58,
    leg: [[92, 900, 1312], [121, 1136, 1312], [130, 1374, 1258]], toe: 0.24, wide: 0.24,
    skirt: { front: [800, 1400], back: [800, 1210] },
    gear: [-560, 500, 1318],
    more: { cape: [0, 480, 1215], train: [0, 600, 1190], r1: [-560, 640, 1318], r2: [-560, 780, 1318], r3: [-560, 920, 1318], bell: [-560, 1060, 1318] },
    hang: { r1: 'torso', r2: 'torso', r3: 'torso', bell: 'torso' },
  },
  // the Gilded Votary, who is met in every realm. wi, wj: his wings, at the back plate and where they fold. gear: the grip of his halberd, at the height it is painted
  votary: {
    K: 0.002, floor: 1474, front: 534, side: 1315, back: 1979,
    hips: 790, waist: 715, neck: 395,
    arm: [[172, 445, 1294], [236, 634, 1272], [319, 782, 1326]], palm: 58,
    leg: [[90, 870, 1318], [121, 1105, 1342], [134, 1392, 1290]], toe: 0.24, wide: 0.24,
    skirt: { front: [800, 1450], back: [800, 1220] },
    gear: [-560, 985, 1315],
    more: { cape: [0, 520, 1205], train: [0, 800, 1160], wiR: [-70, 480, 1205], wjR: [-180, 400, 1165], wiL: [70, 480, 1205], wjL: [180, 400, 1165] },
  },
  // the Solarius Champion. gear: the grip of his halberd, at the height it is painted. shield: the middle of the cross on it
  solarius: {
    K: 0.002, floor: 1455, front: 470, side: 1160, back: 1722,
    hips: 800, waist: 725, neck: 400,
    arm: [[186, 478, 1140], [226, 652, 1120], [304, 798, 1178]], palm: 60,
    leg: [[92, 880, 1165], [118, 1105, 1184], [126, 1385, 1138]], toe: 0.3, wide: 0.24,
    skirt: { front: [810, 1272], back: [810, 1074] },
    gear: [-560, 985, 1160],
    more: { wiR: [-60, 500, 1050], wjR: [-190, 390, 1005], wiL: [60, 500, 1050], wjL: [190, 390, 1005], shield: [760, 1000, 1160] },
    hang: { shield: 'torso' },
  },

  // the Weeping Sentinel. wi, wj: his wings, the right one of marble and the left one of light. gear: the grip of his column, at the height it is painted.
  // cR, cL 1 to 4: the chains from his back to his wrists, sculpted hanging straight down; dg: the end that hangs from the left one. tr: what is made fast
  // to his ankles, and fl the rest of it, that lies on the ground
  sentinel: {
    K: 0.002, floor: 1428, front: 456, side: 1235, back: 1836,
    hips: 785, waist: 700, neck: 400,
    arm: [[140, 445, 1195], [196, 632, 1190], [256, 752, 1230]], palm: 60,
    leg: [[90, 870, 1240], [98, 1072, 1230], [111, 1350, 1203]], toe: 0.24, wide: 0.23,
    skirt: { front: [790, 1335], back: [790, 1130] },
    gear: [-560, 540, 1235],
    more: {
      wiR: [-55, 440, 1125], wjR: [-190, 330, 1065], wiL: [55, 440, 1125], wjL: [190, 330, 1065],
      ...Object.fromEntries([['R', -1], ['L', 1]].flatMap(([n, s]) => [...[0, 1, 2, 3].map((i) => [`c${n}${i + 1}`, [s * 121, 612 + i * 100, 1142]]), ['tr' + n, [s * 156, 1322, 1190]], ['fl' + n, [s * 205, 1418, 1140]]])),
      dg: [229, 790, 1240],
    },
    hang: { cR1: 'torso', cR2: 'torso', cR3: 'torso', cR4: 'torso', cL1: 'torso', cL2: 'torso', cL3: 'torso', cL4: 'torso', dg: 'torso', trR: 'hips', trL: 'hips', flR: 'hips', flL: 'hips' },
  },

  // the Halo Weaver, who floats. low, palm2: her second pair of arms. fold: all four are folded the way they are painted. wi, wj: her stoles, from the shoulder
  // and from the knee; cape, train: the rags behind her
  weaver: {
    K: 0.002, floor: 1445, front: 530, side: 1345, back: 2157,
    hips: 740, waist: 690, neck: 400,
    arm: [[108, 470, 1328], [232, 545, 1312], [342, 468, 1398]], palm: 45, fold: true,
    low: [[106, 548, 1326], [187, 622, 1312], [302, 698, 1380]], palm2: 40,
    leg: [[45, 800, 1330], [42, 1055, 1338], [38, 1312, 1312]], toe: 0, wide: 0.12,
    skirt: { front: [740, 1440], back: [740, 1286] },
    gear: [-560, 1000, 1345],
    more: { cape: [0, 500, 1264], train: [0, 790, 1235], wiR: [-85, 490, 1414], wjR: [-165, 800, 1412], wiL: [85, 490, 1414], wjL: [165, 800, 1412] },
  },

  // it floats, and its legs hang. wi, wj: the upper wings, at the back and where they fold; wk, wl: the lower ones. gear: the knot its censer hangs from.
  // slR, slL: what droops of the sleeves; chR, chL: the chain from each wrist; stR, stL: the torn ends of its sash
  choir: {
    K: 0.002, floor: 1362, front: 534, side: 1385, back: 2153,
    hips: 800, waist: 770, neck: 535,
    arm: [[148, 590, 1358], [213, 715, 1336], [262, 822, 1418]], palm: 50,
    leg: [[60, 860, 1385], [68, 1096, 1462], [56, 1265, 1345]], toe: 0.06, wide: 0.12,
    skirt: { front: [815, 1500], back: [815, 1290] },
    gear: [78, 834, 1526],
    more: { wiR: [-54, 575, 1288], wjR: [-160, 430, 1238], wiL: [54, 575, 1288], wjL: [160, 430, 1238], wkR: [-54, 665, 1288], wlR: [-215, 640, 1212], wkL: [54, 665, 1288], wlL: [215, 640, 1212], halo: [0, 244, 1365], slR: [-213, 715, 1336], slL: [213, 715, 1336], chR: [-262, 836, 1416], chL: [262, 836, 1416], stR: [-124, 826, 1330], stL: [124, 826, 1330] },
    hang: { gear: 'hips', halo: 'head', slR: 'torso', slL: 'torso', chR: 'torso', chL: 'torso', stR: 'hips', stL: 'hips' },
  },

  // the Candlemother. halo: the ring behind her hood; slR, slL: what droops of her sleeves. cape, train: her cloak, which is in two halves. gear: where she grips her candlestick
  candle: {
    K: 0.002, floor: 1471, front: 610, side: 1310, back: 1968,
    hips: 790, waist: 690, neck: 405,
    arm: [[150, 470, 1298], [255, 635, 1322], [333, 775, 1385]], palm: 56,
    leg: [[74, 870, 1310], [90, 1150, 1318], [95, 1412, 1282]], toe: 0.08, wide: 0.2,
    skirt: { front: [800, 1430], back: [800, 1205] },
    gear: [-560, 655, 1310],
    more: { cape: [0, 560, 1210], train: [0, 860, 1150], halo: [0, 420, 1262], slR: [-255, 635, 1322], slL: [255, 635, 1322] },
    hang: { halo: 'torso', slR: 'torso', slL: 'torso' },
  },

  // the Bellbearer. cape: where the bell is chained to his back; shield: where its clapper hangs in it. gear: the grip of his mace, at the height it is painted
  bellbearer: {
    K: 0.002, floor: 1408, front: 455, side: 1262, back: 1867,
    hips: 800, waist: 730, neck: 435,
    arm: [[192, 475, 1222], [246, 655, 1198], [312, 818, 1250]], palm: 60,
    leg: [[90, 880, 1262], [120, 1098, 1274], [132, 1335, 1212]], toe: 0.36, wide: 0.27,
    skirt: { front: [795, 1375], back: [790, 1160] },
    gear: [-600, 760, 1262],
    more: { cape: [0, 420, 1200], shield: [0, 394, 1098] },
    hang: { shield: 'torso' },
  },

  // the Stained Seraph, who floats with his toes down. wm, wi, wk: his upper, middle and lower wings where they leave his back, and wn, wj, wl where they fold.
  // gear: the grip of his spear, at the height it is painted
  seraph: {
    K: 0.002, floor: 1408, front: 555, side: 1290, back: 1923,
    hips: 790, waist: 718, neck: 440,
    arm: [[138, 490, 1272], [188, 648, 1250], [218, 795, 1296]], palm: 55,
    leg: [[66, 850, 1288], [70, 1062, 1298], [70, 1292, 1246]], toe: 0.04, wide: 0.2,
    skirt: { front: [780, 1376], back: [762, 1216] },
    gear: [-560, 850, 1290],
    more: {
      cape: [0, 540, 1216], train: [0, 760, 1210], stR: [-76, 720, 1362], stL: [76, 720, 1362],
      wmR: [-76, 503, 1204], wnR: [-184, 370, 1176], wmL: [76, 503, 1204], wnL: [184, 370, 1176],
      wiR: [-76, 546, 1204], wjR: [-206, 502, 1166], wiL: [76, 546, 1204], wjL: [206, 502, 1166],
      wkR: [-74, 602, 1204], wlR: [-206, 648, 1164], wkL: [74, 602, 1204], wlL: [206, 648, 1164],
    },
    hang: { stR: 'hips', stL: 'hips' },
  },

  // the Dawnhart: as the Grafting Hart below, and what hangs from him. bR, rR, cR, bL, sL, oL, cL: bells and rings from his antlers, wR, wL: the slack chains between two tines; mR, mL: the medals under his saddle;
  // cnR, cnL, lnR, lnL: what hangs at his haunch and at his shoulder
  hart: {
    K: 0.0025, floor: 1430, front: 1343, side: 430, back: 2197,
    bones: {
      hips: [0, 862, 225], loin: [0, 862, 385, 'hips'], chest: [0, 862, 540, 'loin'],
      n1: [0, 815, 690, 'chest'], n2: [0, 725, 730, 'n1'], n3: [0, 635, 765, 'n2'], head: [0, 550, 795, 'n3'], earR: [-66, 492, 786, 'head'], earL: [66, 492, 786, 'head'], tail: [0, 775, 140, 'hips'],
      sfR: [-88, 930, 640, 'chest'], kfR: [-78, 1178, 658, 'sfR'], ffR: [-81, 1345, 656, 'kfR'], sfL: [88, 930, 640, 'chest'], kfL: [78, 1178, 658, 'sfL'], ffL: [81, 1345, 656, 'kfL'],
      shR: [-80, 870, 225, 'hips'], khR: [-84, 1000, 262, 'shR'], chR: [-72, 1138, 150, 'khR'], fhR: [-76, 1350, 156, 'chR'], shL: [80, 870, 225, 'hips'], khL: [84, 1000, 262, 'shL'], chL: [72, 1138, 150, 'khL'], fhL: [76, 1350, 156, 'chL'],
      bR: [-298, 372, 690, 'head'], rR: [-211, 398, 688, 'head'], cR: [-181, 206, 652, 'head'], bL: [360, 290, 480, 'head'], sL: [207, 392, 688, 'head'], oL: [290, 380, 690, 'head'], cL: [181, 206, 652, 'head'], wR: [-332, 339, 605, 'head'], wL: [281, 346, 597, 'head'],
      mR: [-140, 915, 517, 'loin'], mL: [140, 915, 517, 'loin'], cnR: [-140, 835, 257, 'hips'], cnL: [140, 835, 257, 'hips'], lnR: [-146, 838, 716, 'chest'], lnL: [146, 838, 716, 'chest'],
    },
  },

  // the Choir Stall: a pew on four legs. h, k, a: hip, knee and ankle, of the fore (F) and the hind (H) ones. sing: what burns in their mouths
  stall: {
    K: 0.002, floor: 1350, front: 1359, side: 460, back: 2247,
    bones: {
      body: [0, 1000, 460], sing: [0, 700, 430, 'body'], drape: [0, 992, 602, 'body'], c1: [-150, 1012, 470, 'body'], c2: [160, 1012, 470, 'body'],
      hFR: [-356, 1127, 562, 'body'], kFR: [-370, 1062, 690, 'hFR'], aFR: [-372, 1272, 722, 'kFR'], hFL: [356, 1127, 562, 'body'], kFL: [370, 1062, 690, 'hFL'], aFL: [372, 1272, 722, 'kFL'],
      hHR: [-356, 1127, 360, 'body'], kHR: [-370, 1062, 232, 'hHR'], aHR: [-372, 1272, 200, 'kHR'], hHL: [356, 1127, 360, 'body'], kHL: [370, 1062, 232, 'hHL'], aHL: [372, 1272, 200, 'kHL'],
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
    // (or, where a rig says fold, as it is painted: from the elbow to the line between the ends)
    const reach = (A, palm) => {
      const [a, b, c] = A.map((p) => at(p, s)), l = minus(c, a), k = minus(b, a).reduce((e, v, i) => e + v * l[i], 0) / (l[0] ** 2 + l[1] ** 2 + l[2] ** 2), want = R.fold ? a.map((v, i) => v + l[i] * k - b[i]) : [-s * 0.5, 0.1, 0.85],
        up = frame(a, unit(minus(a, b)), want), low = frame(b, unit(minus(b, c)), want), d = low.y.map((v) => -v);
      return [up, low, { o: c.map((v, i) => v + d[i] * palm * K), y: low.z, z: d, x: cross(low.z, d) }];
    }, [up, low, end] = reach(R.arm, R.palm),
      [h, k, f] = R.leg.map((p) => at(p, s)), t = R.toe;
    put('sh' + n, up);
    put('ua' + n, up);
    put('la' + n, low);
    put('ha' + n, end);
    // a second pair, with a length of its own: SIZE.low
    if (R.low) {
      reach(R.low, R.palm2).forEach((f, i) => put(['ua', 'la', 'ha'][i] + n + '2', f));
      const [a, b, c] = R.low.map((p) => at(p, s));
      SIZE['sh' + n + '2'] = [a[0], a[1] - waist, a[2]];
      SIZE.low = { arm: far(a, b), fore: far(b, c), palm: R.palm2 * K };
    }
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
