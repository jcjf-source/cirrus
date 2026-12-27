// The bones of those who wait in the Painted Orchards, standing as they are painted in concept-art/bosses/roster/02_painted_orchards, and what they
// are made of (js/orchardmaps.js, by tools/orchard.py). Joints are written in the painting's own pixels: [out from the middle, down the page, forward].
// Shared by js/orchardbody.js and the scripts that sculpt them (tools/orchard.mjs).
import ORCHARD from './orchardmaps.js';
import NIGHT from './nightmaps.js';
import { NIGHTS } from './nightrigs.js';

const MAPS = { ...ORCHARD, ...NIGHT };
const { hypot, sin, cos, PI } = Math;
const unit = (v) => {
    const l = hypot(...v) || 1;
    return v.map((q) => q / l);
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  minus = (a, b) => a.map((v, i) => v - b[i]);

/* ---------- arms: a bone lies along its own +Y, and its +Z is the outside of the elbow or the back of the hand ---------- */
const arm = (n, s, e, w, tip, back, up = 'chest') => [
  [`u${n}*`, up, s, e, [0, 0, -1]], [`f${n}*`, `u${n}*`, e, w, [0, 0, -1]], [`h${n}*`, `f${n}*`, w, tip, back],
  // knuckles, the joint after them, and the thumb: places in the hand's own space, x across the palm
  [`k${n}*`, `h${n}*`, [0, 86, 2]], [`j${n}*`, `k${n}*`, [0, 62, 0]], [`t${n}*`, `h${n}*`, [30, 24, -6], [0.62, 0.72, -0.3]],
];
export const SECTORS = 8;
const gown = (rows) => Array.from({ length: SECTORS }, (_, i) => rows.map(([n, up, y, w, b, f]) => {
  const a = (i / SECTORS) * 2 * PI;
  return [n + i, up ? up + i : 'hips', [w * sin(a), y, (b + f) / 2 + ((f - b) / 2) * cos(a)]];
})).flat();

// how each stuff shines. tile: which cloth by the yard it is cut from, and how many of its own metres one yard is. cut: it is torn where the sheet is empty
// hot: how much of its brightness is its own light (uHeat). dim: how dark it is beside the yard it was cut from
const stuff = (o) => ({ metal: 0, rough: 0, cut: 0, hot: 0, yard: 0.5, dim: 1, ...o });
const RIGS = {
  widow: {
    K: 0.00115, floor: 2400, mid: 1169,
    tree: [
      ['hips', null, [0, 1110, 0]], ['torso', 'hips', [0, 1060, 0]], ['chest', 'torso', [0, 900, 0]], ['neck', 'chest', [0, 690, -15]], ['head', 'neck', [0, 620, -10]],
      ['sun', 'head', [0, 385, 0]], ['ch*', 'sun', [300, 400, -4]],
      ['va', 'head', [0, 430, -120]], ['vb', 'va', [0, 800, -190]], ['vc', 'vb', [0, 1250, -290]], ['vd', 'vc', [0, 1650, -380]],
      ...arm(1, [212, 745, -46], [433, 675, -34], [555, 425, 10], [645, 350, 40], [0.5, 0.62, 0.6]),
      ...arm(2, [220, 880, -58], [453, 938, -40], [692, 793, 16], [800, 778, 46], [0.05, 0.9, 0.45]),
      ...arm(3, [232, 800, 0], [363, 1082, 6], [608, 1222, 60], [680, 1318, 92], [0.62, 0.42, 0.66]),
      ['cu*', 'f3*', [363, 1082, 6]],
      ...gown([['ga', '', 1175, 230, -165, 150], ['gb', 'ga', 1640, 505, -400, 370], ['gc', 'gb', 2060, 620, -560, 465]]),
    ],
    stuff: {
      porcelain: { tile: 'porcelain', yard: 0.5 }, face: { tile: 'porcelain', yard: 0.5 }, hand: { tile: 'porcelain', yard: 0.3 }, silk: { tile: 'silk', yard: 0.5, rough: 0.6 }, gold: { tile: 'gold', yard: 0.24, metal: 0.8, rough: 0.34 },
      brass: { tile: 'gold', yard: 0.24, metal: 0.8, rough: 0.4, dim: 0.42 }, lining: { tile: 'silk', dim: 0.12, rough: 0.95 },
      veil: { tile: 'veil', cut: 1, rough: 0.85 }, frill: { tile: 'frill', cut: 1, rough: 0.8 }, gown: { tile: 'gown', cut: 1 }, eye: { tile: 'gold', yard: 0.1, hot: 1 }, thread: { tile: 'gold', yard: 0.24, metal: 0.5, rough: 0.3, hot: 0.7 },
    },
  },
  // after the arches in concept-art/realms/02_painted_orchards/option_a_blossom_trellis.jpg, a pixel to a millimetre. It breaks where its bones meet
  trellis: {
    K: 0.001, floor: 3300, mid: 0,
    tree: [
      ['base', null, [0, 3300, 0]], ['colL', null, [560, 1650, 0]], ['colR', null, [-560, 1850, 0]], ['arcL', null, [330, 830, 0]], ['arcR', null, [-330, 830, 0]], ['key', null, [0, 480, 0]],
      ...[[0, 420, 1010], [1, 212, 812], [2, -140, 776], [3, -392, 952]].map(([i, x, y]) => ['pear' + i, i < 2 ? 'arcL' : 'arcR', [x, y, 0]]),
    ],
    stuff: {
      stone: { tile: 'stone', yard: 0.7, dim: 0.86 }, gold: { tile: 'gold', yard: 0.24, metal: 0.8, rough: 0.36 }, bark: { tile: 'bark', yard: 0.34, rough: 0.9 }, pear: { tile: 'pear', yard: 0.3, metal: 0.35, rough: 0.24 },
      blossom: { tile: 'blossom', cut: 1, rough: 0.75 }, rose: { tile: 'rose', cut: 1, rough: 0.75 }, leaf: { tile: 'leaf', cut: 1, rough: 0.7 },
    },
  },
  // His husk is in three, that open from its bowl: R with most of his face, L with the rest of it, B behind with the sun on it
  pippin: {
    K: 0.0014, floor: 1690, mid: 1168,
    tree: [
      ['egg', null, [0, 1250, 0]], ['R', 'egg', [-440, 1190, 0]], ['L', 'egg', [440, 1190, 0]], ['B', 'egg', [0, 1190, -420]], ['jaw', 'R', [110, 625, 190]], ['halo', 'B', [-6, 676, -215]],
      ['seed', null, [0, 960, 0]], ['stem', 'seed', [0, 800, 0]], ['sl', 'stem', [6, 752, 0]], ['sr', 'stem', [-6, 752, 0]],
      ['thR', 'egg', [-332, 1238, 0], [-362, 1428, 34], [0, 0, 1]], ['knR', 'thR', [-362, 1428, 34], [-340, 1600, 0], [0, 0, 1]], ['ftR', null, [-340, 1600, 0]],
      ['thL', 'egg', [372, 1238, 0], [416, 1428, 34], [0, 0, 1]], ['knL', 'thL', [416, 1428, 34], [386, 1600, 0], [0, 0, 1]], ['ftL', null, [386, 1600, 0]],
      // his arms, each from its elbow: the wrist, the fingertips, and which way the back of the hand looks
      ...[
        ['R', [-268, 662, 180], [-323, 560, 262], [-365, 470, 286], [0.1, 0.1, -1]], ['L', [322, 642, 70], [390, 549, 120], [416, 465, 140], [0.2, 0.1, -1]],
        ['R', [-292, 920, 270], [-322, 848, 372], [-371, 745, 396], [-0.75, 0, 0.66]], ['R', [-254, 918, 288], [-296, 846, 398], [-355, 746, 414], [0.75, 0, -0.66]],
        ['R', [-166, 996, 374], [-181, 925, 462], [-212, 825, 480], [-0.35, 0, -0.9]],
        ['R', [40, 1050, 388], [172, 950, 498], [214, 842, 512], [-0.8, 0, 0.6]], ['L', [304, 1045, 315], [262, 950, 480], [240, 844, 500], [0.8, 0, 0.6]],
        ['L', [378, 952, 180], [485, 895, 232], [569, 835, 256], [0.1, -1, -0.35]],
        ['B', [-212, 803, -334], [-275, 718, -425], [-318, 625, -455], [0.1, 0.1, 1]], ['B', [231, 943, -372], [312, 892, -470], [392, 838, -505], [0.1, -1, 0.35]],
      ].flatMap(([on, e, w, t, back], i) => [['e' + i, on, e, w, [0, 0, 1]], ['w' + i, 'e' + i, w, t, back], ['k' + i, 'w' + i, [0, 64, 0]]]),
    ],
    stuff: {
      shell: { tile: 'china', yard: 0.8, dim: 0.76 }, bowl: { tile: 'china', yard: 0.8, dim: 0.7 }, hand: { tile: 'china', yard: 0.6, dim: 0.8 }, lining: { tile: 'leafgold', yard: 0.5, metal: 0.55, rough: 0.42, hot: 0.2 }, gold: { tile: 'gold', yard: 0.24, metal: 0.8, rough: 0.34 }, iron: { tile: 'iron', yard: 0.2, metal: 0.6, rough: 0.42 },
      bark: { tile: 'bark', yard: 0.4, rough: 0.9 }, seed: { tile: 'leafgold', yard: 0.3, metal: 0.35, rough: 0.3, hot: 0.28 }, petal: { tile: 'petal', cut: 1, rough: 0.7 }, torn: { tile: 'torn', cut: 1, rough: 0.7 }, dusk: { tile: 'torn', cut: 1, rough: 0.8, dim: 0.4 },
      blossom: { tile: 'blossom', cut: 1, rough: 0.75, dim: 0.82 }, leaf: { tile: 'leaf', cut: 1, rough: 0.7 },
    },
  },
  ...NIGHTS, // the Thousand Lamps and the Choir Stair
};
export const ARMS = 10;
// how high each of a trellis's columns snaps, in millimetres, his left and his right
export const SNAP = [1120, 720];

const made = {};
export const STUFF = (name) => Object.keys(RIGS[name].stuff);
export function rigOf(name) {
  if (made[name]) return made[name];
  const R = RIGS[name],
    { K } = R,
    BONES = {},
    FRAMES = [],
    up = {},
    at = ([x, y, z], s = 1) => [x * K * s, (R.floor - y) * K, z * K];
  for (const [name, over, p, to, back] of R.tree)
    for (const [n, s] of name.includes('*') ? [['L', 1], ['R', -1]] : [['', /^[kjt]\d*R$/.test(name) ? -1 : 1]]) {
      const id = name.replace('*', n),
        from = over?.replace('*', n);
      let f;
      if (/^[kjt]\d/.test(name)) {
        // inside a hand: along it, across it, and out of its back
        const H = FRAMES[BONES[from]], put = (v, m = 1) => [0, 1, 2].map((i) => H.x[i] * v[0] * s * m + H.y[i] * v[1] * m + H.z[i] * v[2] * m);
        const y = to ? unit(put(to)) : H.y, z = unit(minus(H.z, y.map((v) => v * (H.z[0] * y[0] + H.z[1] * y[1] + H.z[2] * y[2]))));
        f = { o: put(p, K).map((v, i) => v + H.o[i]), x: cross(y, z), y, z };
      } else if (to) {
        const o = at(p, s), y = unit(minus(at(to, s), o)), b = [back[0] * s, back[1], back[2]], d = b[0] * y[0] + b[1] * y[1] + b[2] * y[2],
          z = unit(b.map((v, i) => v - y[i] * d));
        f = { o, x: cross(y, z), y, z, l: hypot(...minus(at(to, s), o)) };
      } else f = { o: at(p, s), x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
      up[id] = from;
      BONES[id] = FRAMES.length;
      FRAMES.push(f);
    }
  return (made[name] = { ...R, name, BONES, FRAMES, up, at, maps: MAPS[name], stuff: Object.fromEntries(Object.entries(R.stuff).map(([k, v]) => [k, stuff(v)])) });
}
