// The bones of those who wait in the Thousand Lamps and on the Choir Stair, and what they are made of. Read together with js/orchardrig.js, which hands them
// on: joints are written in the pixels of the paintings in concept-art/bosses/roster, [out from the middle, down the page, forward].
const { sin, cos, PI } = Math;
export const BREADTHS = 8;
// eight breadths of cloth from the hips, each three bones long. rows: [name, the bone above, height, out from the middle, half the width, back, front]
export const skirt = (rows, top = 'hips') => Array.from({ length: BREADTHS }, (_, i) => rows.map(([n, up, y, x, w, b, f]) => {
  const a = (i / BREADTHS) * 2 * PI;
  return [n + i, up ? up + i : top, [x + w * sin(a), y, (b + f) / 2 + ((f - b) / 2) * cos(a)]];
})).flat();
// an arm on one side only, as it was painted: shoulder, elbow, wrist, fingertips, which way the back of the hand looks. h: how large the hand is
const arm = (id, s, e, w, tip, back, h = 1, up = 'chest') => {
  const m = id.endsWith('R') ? -1 : 1;
  return [[`u${id}`, up, s, e, [0, 0, -1]], [`f${id}`, `u${id}`, e, w, [0, 0, -1]], [`h${id}`, `f${id}`, w, tip, back],
    [`k${id}`, `h${id}`, [0, 86 * h, 2 * h]], [`j${id}`, `k${id}`, [0, 62 * h, 0]], [`t${id}`, `h${id}`, [30 * h, 24 * h, -6 * h], [0.62, 0.72, -0.3]]];
};
const row = (n, up, pts) => pts.map((p, i) => [n + i, i ? n + (i - 1) : up, p]);
// what nearly all of them are cut from
const GOLD = { tile: 'gold', yard: 0.24, metal: 0.8, rough: 0.34 }, BRASS = { ...GOLD, rough: 0.42, dim: 0.42 }, IRON = { tile: 'iron', yard: 0.4, metal: 0.55, rough: 0.42 };

export const NIGHTS = {
  // Sister Wick. She does not touch the floor. Two braids hang from the back of her head, alight from halfway down
  wick: {
    K: 0.0017, floor: 1690, mid: 900, lift: 0.34,
    tree: [
      ['hips', null, [10, 890, 0]], ['torso', 'hips', [0, 800, 0]], ['chest', 'torso', [0, 640, 0]], ['neck', 'chest', [10, 440, -12]], ['head', 'neck', [10, 385, -10]], ['halo', 'head', [30, 290, -70]],
      ...arm('1L', [160, 505, -20], [238, 680, -24], [338, 772, 50], [412, 884, 104], [0.1, 0.35, -1], 0.52), ...arm('1R', [-128, 505, -10], [-172, 672, -10], [-270, 758, 64], [-372, 842, 118], [-0.1, 0.35, -1], 0.52),
      ...row('v', 'head', [[20, 330, -90], [24, 500, -130], [30, 700, -190], [36, 930, -260]]),
      ...[['a', 1], ['b', -1]].flatMap(([n, s]) => row(n, 'head', [[10 + s * 46, 350, -70], [10 + s * 120, 480, -190], [10 + s * 190, 640, -330], [10 + s * 210, 830, -450], [10 + s * 180, 1030, -560], [10 + s * 150, 1220, -680]])),
      ...skirt([['ga', '', 930, 22, 160, -120, 110], ['gb', 'ga', 1150, 50, 262, -200, 170], ['gc', 'gb', 1370, 74, 330, -260, 214]]),
    ],
    stuff: {
      wax: { tile: 'wax', yard: 0.4 }, hand: { tile: 'wax', yard: 0.3 }, habit: { tile: 'habit', yard: 0.6, rough: 0.7 }, gold: GOLD, brass: BRASS, iron: IRON, hair: { tile: 'hair', yard: 0.16, rough: 0.7 }, ember: { tile: 'hair', yard: 0.16, hot: 0.5, rough: 0.7 },
      flame: { tile: 'flame', cut: 1, hot: 0.8, rough: 1 }, flame2: { tile: 'flame2', cut: 1, hot: 0.8, rough: 1 }, rag: { tile: 'rag', cut: 1, rough: 0.8 }, shift: { tile: 'shift', cut: 1, rough: 0.6 }, bead: { tile: 'iron', yard: 0.1, dim: 0.5, metal: 0.5, rough: 0.3 },
    },
  },
  // The Wax Bailiff, and the cage of fire he swings. cg: where its three chains meet in his fist, and towards the cage
  bailiff: {
    K: 0.00165, floor: 1612, mid: 1370, lift: 0.34,
    tree: [
      ['hips', null, [0, 980, 0]], ['torso', 'hips', [0, 900, 0]], ['chest', 'torso', [0, 760, 0]], ['neck', 'chest', [50, 540, 20]], ['head', 'neck', [66, 480, 30]],
      ...arm('1L', [320, 510, -10], [566, 760, -20], [478, 950, 100], [456, 1064, 130], [0.7, 0.2, 0.6]).slice(0, 3), ...arm('1R', [-262, 500, -10], [-340, 770, 60], [-452, 664, 190], [-506, 566, 236], [-0.2, -0.4, 1]).slice(0, 3),
      ['cg', 'h1R', [-512, 604, 244], [-850, 1150, 244], [0, 0, -1]],
      ['thL', 'hips', [170, 1000, 0], [330, 1240, 70], [0, 0, -1]], ['shL', 'thL', [330, 1240, 70], [372, 1500, 0], [0, 0, -1]], ['ftL', null, [372, 1500, 0]],
      ['thR', 'hips', [-160, 1000, 0], [-316, 1230, 70], [0, 0, -1]], ['shR', 'thR', [-316, 1230, 70], [-370, 1500, 0], [0, 0, -1]], ['ftR', null, [-370, 1500, 0]],
      ['key', 'hips', [130, 1020, 230]],
      ...skirt([['ga', '', 1000, 0, 240, -210, 210], ['gb', 'ga', 1140, 0, 330, -290, 260], ['gc', 'gb', 1290, 0, 400, -350, 300]]),
    ],
    stuff: {
      iron: { tile: 'iron', yard: 0.7, metal: 0.55, rough: 0.42 }, wax: { tile: 'wax', yard: 0.5 }, gold: GOLD, brass: { ...GOLD, dim: 0.5 }, mail: { tile: 'mail', yard: 0.3, metal: 0.6, rough: 0.4 }, fire: { tile: 'fire', yard: 0.3, hot: 0.55, rough: 1 },
      flame: { tile: 'flame', cut: 1, hot: 0.8, rough: 1 }, rag: { tile: 'rag', cut: 1, rough: 0.85 }, black: { tile: 'iron', yard: 0.7, dim: 0.12, rough: 1 },
    },
  },
  // The Snuffer: a bell upon a clockwork that walks. neck: the yoke that lifts it. head: where it hangs from that. ca, cb: two censers
  snuffer: {
    K: 0.0017, floor: 1700, mid: 1080, lift: 0.34,
    tree: [
      ['hips', null, [0, 800, -300]], ['torso', 'hips', [0, 790, -300]], ['chest', 'torso', [0, 780, -300]], ['neck', 'chest', [0, 720, -300]], ['head', 'neck', [39, 492, -77]], ['orb', 'head', [58, 341, -140]],
      ['gl', 'hips', [150, 800, -300]], ['gr', 'hips', [-150, 800, -300]], ['ca', 'chest', [215, 640, -330]], ['cb', 'chest', [-215, 640, -330]],
      ...[['FL', 110, -240, 372, 790, -10, 400, 1480, 150], ['FR', -110, -240, -372, 790, -10, -400, 1480, 150], ['BL', 100, -370, 330, 800, -540, 350, 1480, -640], ['BR', -100, -370, -330, 800, -540, -350, 1480, -640]].flatMap(([n, hx, hz, kx, ky, kz, x, y, z]) =>
        [['th' + n, 'hips', [hx, 830, hz], [kx, ky, kz], [0, 1, 0]], ['sh' + n, 'th' + n, [kx, ky, kz], [x, y, z], [0, 0, -1]], ['ft' + n, null, [x, y, z]]]),
    ],
    stuff: {
      bell: { tile: 'bell', rough: 0.5, dim: 0.9 }, upper: { tile: 'upper', rough: 0.5 }, lower: { tile: 'lower', rough: 0.5 }, hub: { tile: 'hub', yard: 0.36, rough: 0.5 }, ember: { tile: 'ember', yard: 0.5, hot: 0.9, rough: 1 }, gold: GOLD, brass: BRASS, iron: IRON,
      flame: { tile: 'flame', cut: 1, hot: 0.8, rough: 1 }, china: { tile: 'china', yard: 0.5 }, face: { tile: 'face', rough: 0.4, dim: 0.8 }, black: { tile: 'iron', yard: 0.4, dim: 0.15, rough: 0.3 },
    },
  },
  // The Bell Without a Tongue. Its tongue is outside it, on a chain (tg)
  clapper: {
    K: 0.0016, floor: 1650, mid: 1220, lift: 0.34,
    tree: [
      ['hips', null, [-40, 760, 0]], ['torso', 'hips', [-40, 760, 0]], ['chest', 'torso', [-40, 760, 0]], ['neck', 'chest', [-140, 330, -30]], ['head', 'neck', [-140, 330, -30]],
      ['tg', null, [60, 1370, 90]],
    ],
    stuff: {
      bell: { tile: 'bell', rough: 0.45 }, bronze: { tile: 'bronze', yard: 0.6, metal: 0.25, rough: 0.45, dim: 0.8 }, handle: { tile: 'handle', yard: 0.4, metal: 0.25, rough: 0.45 }, inner: { tile: 'inner', yard: 0.7, hot: 0.35, rough: 0.8 }, iron: { tile: 'iron', yard: 0.45, metal: 0.4, rough: 0.45 }, gold: GOLD, brass: BRASS, marble: { tile: 'china', yard: 0.9, rough: 0.5, dim: 0.5 },
      flame: { tile: 'flame', cut: 1, hot: 0.8, rough: 1 }, black: { tile: 'iron', yard: 0.4, dim: 0.12, rough: 0.9 },
    },
  },
  // The Uncounted Soul, and what stands behind him and is not on the list either (dm, dc, dn, dh, and the arms 2L and 2R). st: his staff
  uncounted: {
    K: 0.0016, floor: 1760, mid: 1110, lift: 0.34,
    tree: [
      ['hips', null, [0, 1120, 0]], ['torso', 'hips', [0, 1060, 0]], ['chest', 'torso', [0, 900, 0]], ['neck', 'chest', [10, 660, -14]], ['head', 'neck', [16, 610, -10]],
      ...arm('1L', [196, 730, -10], [290, 960, 0], [330, 1190, 70], [345, 1300, 110], [0.9, 0.1, 0.2]).slice(0, 3), ...arm('1R', [-176, 730, -10], [-262, 960, 20], [-392, 896, 150], [-540, 880, 172], [0, 0, -1], 1.2),
      ['st', null, [-452, 890, 196]],
      ['dm', null, [240, 1000, -360]], ['dc', 'dm', [240, 800, -360]], ['dn', 'dc', [240, 520, -330]], ['dh', 'dn', [240, 400, -280]],
      ...arm('2L', [560, 600, -350], [740, 850, -350], [745, 1110, -110], [735, 1330, 20], [0.5, 0, -1], 1.5, 'dc'), ...arm('2R', [-90, 620, -350], [-440, 800, -390], [-620, 1050, -130], [-690, 1240, 0], [-0.4, 0, -1], 1.5, 'dc'),
      ...row('w', 'dm', [[240, 1000, -360], [230, 1200, -420], [210, 1400, -520]]),
      ...skirt([['ga', '', 1130, 5, 205, -140, 155], ['gb', 'ga', 1330, 30, 300, -220, 220], ['gc', 'gb', 1530, 60, 410, -310, 280]]),
    ],
    stuff: {
      robe: { tile: 'robe', yard: 0.6, rough: 0.75 }, dark: { tile: 'dark', yard: 0.6, rough: 0.6 }, horn: { tile: 'horn', yard: 0.3, rough: 0.5 }, china: { tile: 'china', yard: 0.5 }, gold: GOLD, brass: BRASS, steel: { tile: 'steel', yard: 0.3, metal: 0.55, rough: 0.35 },
      glass: { tile: 'glass', hot: 0.55, rough: 0.6 }, flame: { tile: 'flame', cut: 1, hot: 0.9, rough: 1 }, eye: { tile: 'glass', yard: 0.5, hot: 1.2, rough: 1 }, rag: { tile: 'rag', cut: 1, rough: 0.8 }, wisp: { tile: 'wisp', cut: 1, rough: 1 }, trim: { tile: 'trim', rough: 0.6 }, black: { tile: 'robe', yard: 0.6, dim: 0.05, rough: 1 },
    },
  },
  // The Precentor: two arms that beat time and two that ask for more. sa, sb: what is being sung, to either side
  precentor: {
    K: 0.0017, floor: 1700, mid: 1168, lift: 0.34,
    tree: [
      ['hips', null, [0, 880, 0]], ['torso', 'hips', [0, 800, 0]], ['chest', 'torso', [0, 700, 0]], ['neck', 'chest', [0, 540, -10]], ['head', 'neck', [0, 470, -10]],
      ...arm('1L', [172, 580, -20], [330, 580, 10], [462, 452, 70], [548, 340, 116], [0.3, 0.2, -1], 0.72), ...arm('1R', [-172, 580, -20], [-338, 576, 10], [-468, 432, 70], [-548, 324, 116], [-0.3, 0.2, -1], 0.72),
      ...arm('2L', [170, 668, -46], [262, 770, 0], [402, 716, 100], [540, 690, 160], [0.1, -1, 0.1], 0.72), ...arm('2R', [-170, 668, -46], [-262, 772, 0], [-404, 704, 100], [-530, 640, 170], [-0.1, 1, 0.5], 0.72),
      ['sa', null, [0, 420, 0]], ['sb', null, [0, 420, 0]],
      ...skirt([['ga', '', 890, 0, 136, -116, 118], ['gb', 'ga', 1100, 0, 250, -210, 200], ['gc', 'gb', 1320, 0, 330, -280, 250]]),
    ],
    stuff: {
      porcelain: { tile: 'china', yard: 0.5 }, hand: { tile: 'china', yard: 0.4 }, cape: { tile: 'cape', yard: 0.7, rough: 0.65 }, gold: GOLD, brass: { ...GOLD, dim: 0.5 }, iron: { tile: 'iron', yard: 0.4, metal: 0.6, rough: 0.36 }, light: { tile: 'light', yard: 0.5, hot: 0.3, rough: 1 },
      rag: { tile: 'rag', cut: 1, rough: 0.8 }, shift: { tile: 'shift', cut: 1, rough: 0.8 }, band: { tile: 'band', rough: 0.8 }, black: { tile: 'iron', yard: 0.4, dim: 0.1, rough: 1 },
    },
  },
  // The Glass Soloist. wa, wb: her upper wings, at the shoulder and further out; va, vb: the lower. q0 to q3: what has broken off her
  soloist: {
    K: 0.00165, floor: 1660, mid: 1126, lift: 0.34,
    tree: [
      ['hips', null, [0, 840, 0]], ['torso', 'hips', [0, 770, 0]], ['chest', 'torso', [0, 650, 0]], ['neck', 'chest', [16, 500, -8]], ['head', 'neck', [26, 446, -6]], ['halo', 'head', [50, 320, -60]],
      ...arm('1L', [122, 566, -14], [212, 706, 4], [322, 816, 74], [414, 906, 128], [0.1, -0.3, -1], 0.58), ...arm('1R', [-104, 566, -14], [-158, 710, 4], [-268, 822, 74], [-356, 906, 128], [-0.1, -0.3, -1], 0.58),
      ...[['L', 1], ['R', -1]].flatMap(([n, s]) => [['wa' + n, 'chest', [s * 150, 512, -84]], ['wb' + n, 'wa' + n, [s * 440, 320, -170]], ['va' + n, 'torso', [s * 120, 770, -90]], ['vb' + n, 'va' + n, [s * 440, 800, -170]]]),
      ['l0', 'hips', [24, 880, 20]], ['l1', 'l0', [34, 1156, 54]], ['r0', 'hips', [54, 880, -30]], ['r1', 'r0', [70, 1150, -30]],
      ...[0, 1, 2, 3].map((i) => ['q' + i, null, [0, 700, 0]]),
      ...skirt([['ga', '', 860, 0, 112, -94, 92], ['gb', 'ga', 1050, 8, 190, -170, 140], ['gc', 'gb', 1230, 20, 300, -250, 200]]),
    ],
    stuff: {
      glass: { tile: 'glass', yard: 0.42, hot: 0.1, dim: 0.74, rough: 0.3 }, hand: { tile: 'glass', yard: 0.5, hot: 0.06, dim: 0.8, rough: 0.3 }, china: { tile: 'china', yard: 0.5, rough: 0.35 }, gold: GOLD, brass: BRASS, wing: { tile: 'wing', cut: 1, hot: 0.16, dim: 0.8, rough: 0.4 }, wing2: { tile: 'wing2', cut: 1, hot: 0.16, dim: 0.8, rough: 0.4 },
      shard: { tile: 'shard', yard: 0.3, hot: 0.16, rough: 0.15 }, rag: { tile: 'rag', cut: 1, hot: 0.08, rough: 0.4 }, black: { tile: 'gold', yard: 0.4, dim: 0.03, rough: 1 },
    },
  },
  // The Rest: a sign for silence. n0 to n3: the hands of four clocks. g0 to g2: wheels in its back. q0, q1: leaves of gold round it
  rest: {
    K: 0.0018, floor: 1640, mid: 1160, lift: 0.34,
    tree: [
      ['hips', null, [-60, 1060, 0]], ['torso', 'hips', [0, 900, 0]], ['chest', 'torso', [0, 620, 0]], ['neck', 'chest', [-20, 360, 0]], ['head', 'neck', [-40, 260, 0]],
      ['n0', 'chest', [-240, 452, 60]], ['n1', 'chest', [292, 340, 40]], ['n2', 'torso', [240, 804, 70]], ['n3', 'torso', [-288, 908, 60]],
      ['g0', 'chest', [-40, 444, 0]], ['g1', 'torso', [120, 860, 0]], ['g2', 'hips', [-260, 1348, 0]], ['q0', null, [0, 860, 0]], ['q1', null, [0, 860, 0]],
    ],
    stuff: { iron: { tile: 'iron', yard: 0.5, rough: 0.35 }, china: { tile: 'china', yard: 0.5, rough: 0.5, dim: 0.62 }, gold: GOLD, brass: BRASS, leaf: { ...GOLD, hot: 0.15 }, black: { tile: 'iron', yard: 0.4, dim: 0.25, rough: 0.25 } },
  },
};
