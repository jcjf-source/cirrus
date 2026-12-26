// The bones of those who wait on the Halcyon Shelf, standing as they are painted in concept-art/bosses/roster/01_halcyon_shelf/turnarounds, and
// where each painting lies on its sheet (js/shelfmaps.js). Joints are written in the painting's own pixels: [out from the middle, down the page,
// across the picture of the side]. Shared by js/boss_shelf.js and the scripts that sculpt them (tools/turnaround.mjs).
import { BONES as HOST, FRAMES as BASE } from './hostrig.js';
import MAPS from './shelfmaps.js';

const { hypot, sin, cos } = Math;
export const K = 0.002; // metres to a pixel of a painting
const unit = (v) => {
    const l = hypot(...v) || 1;
    return v.map((q) => q / l);
  },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  minus = (a, b) => a.map((v, i) => v - b[i]),
  far = (a, b) => hypot(...minus(a, b)),
  flat = (o) => ({ o, x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }),
  // Y along y, Z as near z as it can be
  frame = (o, y, z) => {
    const k = y[0] * z[0] + y[1] * z[1] + y[2] * z[2],
      f = unit(z.map((v, i) => v - y[i] * k));
    return { o, x: cross(y, f), y, z: f };
  };

/* ---------- where the paintings lie ----------
   for each side a piece may be seen from: [box, the pixel its middle lies on, how many pixels go by for each one of its own]
   metal, rough: how it shines. cut: 1, it is torn where the sheet is empty; 2, nobody painted it from above, and there it keeps its own colour; 3, nor from anywhere but straight on. hot: how much of its brightness is its own light; less than nothing, and it only glows, red, to warn (uWarn) */
const seen = (o) => ({ metal: 0, rough: 0, cut: 0, hot: 0, ...o });
const RIGS = {
  pascal: {
    floor: 1366, front: 450.5, side: 1035, back: 1617.5,
    hips: 745, waist: 690, neck: 385,
    arm: [[165, 432, 985], [236, 634, 975], [305, 792, 1032]], palm: 34,
    leg: [[92, 832, 1040], [117, 1062, 1048], [121, 1306, 1000]], toe: 0.2, wide: 0.24,
    skirt: { front: [770, 1140], back: [745, 912] },
    gear: [2555 - 450.5, 1212, 1060], shield: [2192 - 450.5, 880, 936],
    // the eight pieces it breaks into: four storeys, each cracked down the middle
    more: { s0a: [1660, 1230, 1060], s0b: [1840, 1230, 1060], s1a: [1665, 1040, 1060], s1b: [1840, 1040, 1060], s2a: [1665, 815, 1060], s2b: [1830, 815, 1060], s3a: [1690, 565, 1060], s3b: [1800, 590, 1060] },
    hang: { s0a: 'shield', s0b: 'shield', s1a: 'shield', s1b: 'shield', s2a: 'shield', s2b: 'shield', s3a: 'shield', s3b: 'shield' },
    codes: {
      body: { front: ['front', 450.5, 1], side: ['side', 1035, 1], back: ['back', 1617.5, -1] },
      crown: { front: ['front', 450.5, 1], side: ['side', 1035, 1], back: ['back', 1617.5, -1], cut: 2 },
      hand: { front: ['side', 1035, 1], side: ['side', 1035, 1], back: ['side', 1035, 1], cut: 2 },
      // under his arms his side is painted over: his back goes on round
      trunk: { front: ['front', 450.5, 1], side: ['back', 1700, -0.45], back: ['back', 1617.5, -1] },
      tower: { front: ['shield', 450.5, 1], side: ['shield', 2370, 0.25], back: ['shield', 450.5, 1], cut: 2 },
      mace: { front: ['mace', 450.5, 1], side: ['mace', 2555, 1], back: ['mace', 450.5, 1], metal: 0.55, rough: 0.42 },
      skirt: { front: ['skirtS', 1010, 1], side: ['skirtS', 1035, 1], back: ['skirtB', 1617.5, -1], cut: 1, rough: 0.9 },
      tabard: { front: ['tabard', 450.5, 1], side: ['tabard', 450.5, 1], back: ['tabard', 450.5, 1], cut: 1, rough: 0.9 },
      flap: { front: ['flap', 450.5, 1], side: ['flap', 450.5, 1], back: ['flap', 450.5, 1], cut: 1, rough: 0.9 },
      flapL: { front: ['flap', 452.5, -1], side: ['flap', 452.5, -1], back: ['flap', 452.5, -1], cut: 1, rough: 0.9 },
    },
  },
  // Her gown stands on the floor and has no feet in it. The parasol is there twice, open and shut; the front half of it open serves for the back as well (open2)
  parasol: {
    floor: 1372, front: 383, side: 1130, back: 1698.5,
    hips: 720, waist: 662, neck: 432,
    arm: [[96, 520, 1098], [158, 664, 1106], [212, 768, 1134]], palm: 26,
    leg: [[40, 760, 1130], [44, 1060, 1132], [48, 1330, 1130]],
    skirt: { front: [740, 1190], back: [740, 1070] },
    gear: [1921, 640, 1130],
    more: { cape: [0, 300, 1120], train: [0, 470, 1040], open: [1921, 640, 1130], open2: [1921, 640, 1130], under: [1921, 404, 1130], lid: [1921, 404, 1130], pole: [1921, 640, 1130], shut: [2128, 1186, 1130] },
    hang: { cape: 'head', train: 'cape', open: 'gear', open2: 'gear', under: 'gear', lid: 'gear', pole: 'gear', shut: 'gear' },
    codes: {
      body: { front: ['front', 383, 1], side: ['side', 1130, 1], back: ['back', 1698.5, -1] },
      gown: { front: ['front', 383, 1], side: ['side', 1130, 1], back: ['back', 1698.5, -1], cut: 1 },
      arm: { front: ['front', 383, 1], side: ['arm', 1130, 1], back: ['back', 1698.5, -1] },
      lace: { front: ['front', 383, 1], side: ['arm', 1130, 1], back: ['back', 1698.5, -1], cut: 1 },
      veil: { front: ['veilF', 383, 1], side: ['veilS', 1130, 1], back: ['veilB', 1698.5, -1], cut: 1, rough: 0.8 },
      crown: { front: ['front', 383, 1], side: ['side', 1130, 1], back: ['back', 1698.5, -1], cut: 1, metal: 0.8, rough: 0.34 },
      gold: { front: ['front', 383, 1], side: ['side', 1130, 1], back: ['back', 1698.5, -1], metal: 0.8, rough: 0.34 },
      lid: { front: ['lid', 383, 1], side: ['lid', 383, 1], back: ['lid', 383, 1], rough: 0.5, metal: 0.25, hot: -1 },
      arch: { front: ['open', 383, 1], side: ['open', 383, 1], back: ['open', 383, 1], cut: 1, metal: 0.7, rough: 0.36 },
      post: { front: ['open', 383, 1], side: ['open', 383, 1], back: ['open', 383, 1], metal: 0.7, rough: 0.36 },
      pole: { front: ['pole', 383, 1], side: ['pole', 383, 1], back: ['pole', 383, 1], metal: 0.6, rough: 0.4 },
      under: { front: ['under', 383, 1], side: ['under', 383, 1], back: ['under', 383, 1], rough: 0.9, hot: 1 },
      shut: { front: ['shut', 383, 1], side: ['shut', 383, 1], back: ['shut', 383, 1], metal: 0.6, rough: 0.38 },
      hand: { front: ['hand', 1130, 1], side: ['hand', 1130, 1], back: ['hand', 1130, 1], rough: 0.35, cut: 3 },
      grille: { front: ['shut', 383, 1], side: ['shut', 383, 1], back: ['shut', 383, 1], cut: 1, metal: 0.7, rough: 0.36 },
    },
  },
  // Marble with quicksilver in it. The turnaround has the sword beside it; it is a fourth picture
  guest: {
    floor: 1484, front: 560, side: 1240, back: 1954,
    hips: 745, waist: 690, neck: 330,
    arm: [[185, 420, 1212], [272, 612, 1205], [365, 778, 1262]], palm: 34,
    leg: [[86, 860, 1255], [114, 1095, 1250], [135, 1402, 1204]], toe: 0.25, wide: 0.24,
    skirt: { front: [770, 1380], back: [740, 1130] },
    gear: [2498 - 560, 1158, 1240],
    // twins: bones that stand where another does and follow it. What is soft in him hangs from these, so that it can run out of the armour.
    // opR: his right hand open, for when it holds nothing
    twin: { qhips: 'hips', qtorso: 'torso', qhead: 'head', qfront: 'front', qshR: 'shR', qshL: 'shL', quaR: 'uaR', quaL: 'uaL', qlaR: 'laR', qlaL: 'laL', qhaR: 'haR', qhaL: 'haL', qthR: 'thR', qthL: 'thL', qsnR: 'snR', qsnL: 'snL', opR: 'haR' },
    hang: { opR: 'torso' },
    codes: {
      body: { front: ['front', 560, 1], side: ['side', 1240, 1], back: ['back', 1954, -1] },
      trunk: { front: ['front', 560, 1], side: ['back', 2030, -0.45], back: ['back', 1954, -1] },
      hip: { front: ['front', 560, 1], side: ['hip', 1240, 1], back: ['back', 1954, -1] },
      hand: { front: ['side', 1240, 1], side: ['side', 1240, 1], back: ['side', 1240, 1], cut: 3 },
      quick: { front: ['front', 560, 1], side: ['back', 2030, -0.45], back: ['back', 1954, -1], metal: 0.42, rough: 0.2, cut: 2, hot: 0.14 },
      run: { front: ['run', 560, 1], side: ['run', 560, 1], back: ['run', 560, 1], metal: 0.42, rough: 0.2, cut: 2, hot: 0.14 },
      mirror: { front: ['front', 560, 1], side: ['side', 1240, 1], back: ['back', 1954, -1], metal: 0.35, rough: 0.16, hot: 0.14 },
      spike: { front: ['front', 560, 1], side: ['side', 1240, 1], back: ['back', 1954, -1], metal: 0.45, rough: 0.34 },
      blade: { front: ['sword', 560, 1], side: ['sword', 2498, 1], back: ['sword', 560, 1], metal: 0.4, rough: 0.2, hot: 0.12 },
      hilt: { front: ['sword', 560, 1], side: ['sword', 2498, 1], back: ['sword', 560, 1] },
    },
  },
  // The ninth, and in the same sculpture one of the eight. tree: bone, what it hangs from, where. A name with * is there twice, L and R
  doves: {
    floor: 1300, front: 593, side: 1360, back: 2128,
    tree: [
      ['body', null, [0, 760, 1360]], ['neck', 'body', [0, 660, 1395]], ['head', 'neck', [0, 590, 1430]], ['halo', 'head', [0, 398, 1375], [0, 0.906, -0.423]], ['crown', 'head', [0, 524, 1441]], ['jaw', 'head', [0, 594, 1486]],
      ['wi*', 'body', [100, 675, 1350]], ['wj*', 'wi*', [215, 575, 1335]], ['wk*', 'wj*', [340, 495, 1325]],
      ['tail', 'body', [0, 905, 1255]], ['tl*', 'tail', [50, 915, 1250]], ['ft*', 'body', [55, 940, 1345]],
      ['ra*', 'body', [115, 650, 1375]], ['rb*', 'ra*', [165, 745, 1375]], ['rc*', 'rb*', [240, 810, 1330]], ['rd*', 'rc*', [300, 860, 1270]],
      ['sa*', 'body', [110, 840, 1290]], ['sb*', 'sa*', [205, 935, 1180]], ['sc*', 'sb*', [255, 1050, 1090]], ['sd*', 'sc*', [205, 1140, 1080]],
      ['va*', 'ft*', [70, 1000, 1395]], ['vb*', 'va*', [170, 1120, 1240]], ['vc*', 'vb*', [290, 1090, 1080]],
    ],
    codes: {
      body: { front: ['front', 593, 1], side: ['side', 1360, 1], back: ['back', 2128, -1] },
      wing: { front: ['wingF', 593, 1], side: ['wingF', 593, 1], back: ['wingB', 2128, -1], cut: 1 },
      arm: { front: ['wingF', 593, 1], side: ['wingF', 593, 1], back: ['wingB', 2128, -1] },
      gold: { front: ['front', 593, 1], side: ['side', 1360, 1], back: ['back', 2128, -1], metal: 0.85, rough: 0.34, cut: 2 },
      claw: { front: ['front', 593, 1], side: ['side', 1360, 1], back: ['back', 2128, -1], metal: 0.8, rough: 0.36, cut: 2 },
      halo: { front: ['front', 593, 1], side: ['side', 1360, 1], back: ['back', 2128, -1], metal: 0.6, rough: 0.34, hot: 0.5 },
      eye: { front: ['front', 593, 1], side: ['side', 1360, 1], back: ['back', 2128, -1], metal: 0.02, rough: 0.06 },
      ribL: { front: ['ribL', 593, 1], side: ['ribL', 593, 1], back: ['ribL', 593, 1], cut: 1, rough: 0.8 },
      ribR: { front: ['ribR', 593, 1], side: ['ribR', 593, 1], back: ['ribR', 593, 1], cut: 1, rough: 0.8 },
      dove: { front: ['dove', 2540, -1], side: ['dove', 2540, -1], back: ['dove', 2540, -1], cut: 2 },
      // its wings are hers, a third of the size: across, down, and what lies on the floor
      doveL: { front: ['wingB', 2105.5, -3.1, 3.1, 1146], side: ['wingB', 2105.5, -3.1, 3.1, 1146], back: ['wingB', 2105.5, -3.1, 3.1, 1146], cut: 1 },
      doveR: { front: ['wingB', 2150.5, -3.1, 3.1, 1146], side: ['wingB', 2150.5, -3.1, 3.1, 1146], back: ['wingB', 2150.5, -3.1, 3.1, 1146], cut: 1 },
    },
  },
};

const made = {};
export const CODES = (name) => Object.keys(RIGS[name].codes);
export function rigOf(name) {
  if (made[name]) return made[name];
  const R = RIGS[name],
    BONES = { ...HOST },
    FRAMES = [...BASE],
    at = ([x, y, z], s = 1) => [x * K * s, (R.floor - y) * K, (z - R.side) * K],
    put = (n, f) => (n in BONES ? (FRAMES[BONES[n]] = f) : ((BONES[n] = FRAMES.length), FRAMES.push(f))),
    rig = (made[name] = { ...R, name, BONES, FRAMES, at, maps: MAPS[name] });
  if (R.tree) {
    // everybody who does not go on two legs
    for (const n in BONES) delete BONES[n];
    FRAMES.length = 0;
    rig.up = {};
    for (const [name, up, p, axis] of R.tree)
      for (const [n, s] of name.includes('*') ? [['L', 1], ['R', -1]] : [['', 1]]) {
        rig.up[name.replace('*', n)] = up?.replace('*', n);
        put(name.replace('*', n), axis ? frame(at(p, s), axis, [0, 0, 1]) : flat(at(p, s)));
      }
    return rig;
  }
  if (!R.arm) return rig;
  const hip = (R.floor - R.hips) * K,
    [S, E, W] = R.arm.map((p) => at(p)),
    [L, N, A] = R.leg.map((p) => at(p));
  rig.SIZE = {
    hip, waist: (R.hips - R.waist) * K, neck: (R.waist - R.neck) * K,
    shR: [-S[0], S[1] - (R.floor - R.waist) * K, S[2]], shL: [S[0], S[1] - (R.floor - R.waist) * K, S[2]],
    arm: far(S, E), fore: far(E, W), palm: R.palm * K,
    thigh: far(L, N), shin: far(N, A), hipX: L[0], hipY: L[1] - hip, ankle: A[1], give: 0.24, toe: R.toe ?? 0.16, wide: R.wide ?? 0.17,
  };
  put('hips', flat([0, hip, 0]));
  put('torso', flat([0, (R.floor - R.waist) * K, 0]));
  put('head', flat([0, (R.floor - R.neck) * K, 0]));
  for (const [n, s] of [['R', -1], ['L', 1]]) {
    // an arm hangs along its own -Y and folds towards its own +Z. The hand: Y runs up the hilt, Z from the wrist to the knuckles
    const [a, b, c] = R.arm.map((p) => at(p, s)),
      want = [-s * 0.5, 0.1, 0.85],
      up = frame(a, unit(minus(a, b)), want),
      low = frame(b, unit(minus(b, c)), want),
      d = low.y.map((v) => -v);
    put('sh' + n, up);
    put('ua' + n, up);
    put('la' + n, low);
    put('ha' + n, { o: c.map((v, i) => v + d[i] * R.palm * K), y: low.z, z: d, x: cross(low.z, d) });
    const [h, k, f] = R.leg.map((p) => at(p, s)),
      t = rig.SIZE.toe;
    put('th' + n, frame(h, unit(minus(h, k)), [0, 0, 1]));
    put('sn' + n, frame(k, unit(minus(k, f)), [0, 0, 1]));
    put('ft' + n, { o: f, x: [cos(t), 0, -s * sin(t)], y: [0, 1, 0], z: [s * sin(t), 0, cos(t)] });
    put('sk' + n, flat(h));
  }
  const q = R.skirt;
  put('front', flat(at([0, q.front[0], q.front[1]])));
  put('back', flat(at([0, q.back[0], q.back[1]])));
  if (R.gear) put('gear', flat(at(R.gear)));
  if (R.shield) put('shield', flat(at(R.shield)));
  for (const n in R.more) put(n, flat(at(R.more[n])));
  if (R.twin) {
    for (const [n, of] of Object.entries(R.twin)) put(n, FRAMES[BONES[of]]);
    rig.hang = { ...R.twin, ...R.hang };
  }
  return rig;
}

// where a point of the model lies on the sheet, seen from the front, the side or the back: u = [0] + across * [2], v = [1] + y * [3]
export function lay(rig, code, side) {
  const c = rig.codes[code]?.[side] ?? Object.values(rig.codes)[0][side],
    [box, mid, k, d = 1, low = rig.floor] = c,
    [l, t, x, y, s] = rig.maps[box];
  return [((mid - l) * s + x) / 2048, ((low - t) * s + y) / 2048, (k * s) / K / 2048, (-s * d) / K / 2048];
}
export function spot(rig, code, side, p) {
  const m = lay(rig, code, side);
  return [m[0] + p[side === 'side' ? 2 : 0] * m[2], m[1] + p[1] * m[3]];
}
export const shine = (rig, code) => seen(rig.codes[code] ?? {});
