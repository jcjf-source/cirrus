// The upper terrace uses the same textured marble, cloth and blossom as
// the rest of the island. Add to its batches, never to the collision list.
import { T, cyl, box, tor, sph, rng } from './gfx.js';
import { Kit, place, ribbon } from './props.js';
import { bloom, cherryTree, vineLeaves } from './cherry.js';
import { H, archBay, pillar, brazier, fallenPetals } from './halcyon.js';

const { PI, sin, cos } = Math;

function dovecote(K) {
  const h = 7.8;
  K.add(cyl(1.36, 1.53, h, 12), H.pale, { p: [0, h / 2, 0], tex: ['ashlar', 2] });
  for (const y of [0.35, 2.32, 4.82, h]) {
    const r = y === h ? 1.66 : 1.55;
    K.add(cyl(r, r - 0.08, 0.26, 12), H.marble, { p: [0, y, 0] })
      .add(cyl(r + 0.04, r + 0.04, 0.09, 12), H.gold, { p: [0, y + 0.17, 0] });
  }
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4, s = sin(a), c = cos(a);
    for (const y of [3.42, 5.76, 6.93]) {
      const d = 1.54 - 0.02 * y;
      K.add(box(0.43, 0.68, 0.14), H.night, { p: [s * d, y, c * d], r: [0, a, 0] })
        .add(cyl(0.27, 0.17, 0.17, 8), H.gold, { p: [s * (d + 0.12), y - 0.39, c * (d + 0.12)] });
    }
  }
  K.add(sph(1.49), H.gold, { p: [0, h + 0.29, 0], s: [1, 1.16, 1] })
    .add(cyl(0.04, 0.12, 2.25, 8), H.gold, { p: [0, h + 2.75, 0] })
    .add(sph(0.17, 8), H.gold, { p: [0, h + 3.88, 0] })
    .add(box(2.7, 0.08, 0.09), H.gold, { p: [0, h - 0.2, 1.4] });
  for (const d of [-1, 1]) ribbon(K, 1.12 * d, h - 0.2, 1.45, 0, 4.35, 0xb33137, 0.33);
  ribbon(K, 0.68, h + 3.69, 0, 0, 0.63, 0xc03837, 1.4);
}

function pavilion(K) {
  const h = 4.9;
  for (const [r, y] of [[3.02, 0.17], [2.79, 0.48], [2.51, 0.8], [2.69, h + 0.1]]) {
    K.add(cyl(r, r + 0.06, 0.33, 12), H.pale, { p: [0, y, 0], tex: ['vein', 1] })
      .add(cyl(r, r, 0.05, 12), H.gold, { p: [0, y + 0.15, 0] });
  }
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * PI / 4, s = sin(a), c = cos(a);
    pillar(K, 2.12 * s, 2.12 * c, h - 0.94, 0.18, 0.94);
    K.add(tor(2.24, 0.073, 20, PI), H.gold, { p: [0, h + 0.28, 0], r: [0, a / 2, 0], s: [1, 1.25, 1] });
  }
  K.add(cyl(0.17, 0.36, 1.23, 8), H.gold, { p: [0, h + 3.38, 0] })
    .add(sph(0.21, 8), H.gold, { p: [0, h + 4, 0] });
}

function bower(K) {
  for (const z of [-0.8, 0.8]) {
    for (const d of [-1, 1]) pillar(K, d * 3, z, 3.9, 0.26);
    for (const [r, k, c] of [[3, 0.14, H.marble], [2.72, 0.05, H.gold]]) {
      K.add(tor(r, k, 28, PI), c, { p: [0, 3.82, z] });
    }
  }
  for (let i = 0; i <= 12; i++) {
    const a = PI * i / 12;
    K.add(box(0.12, 0.16, 2.42), H.wood, { p: [3 * cos(a), 3.82 + 3 * sin(a), 0], r: [0, 0, a] });
  }
}

// Two old stems wind up opposite columns of the bower and meet over the arch.
const STEMS = [[-1, 0.8], [1, -0.8]].map(([d, z]) => {
  const stem = [];
  for (let i = 0; i <= 13; i++) {
    const a = i * 0.95 + d, r = 0.4 - 0.008 * i;
    stem.push([d * 3 + r * sin(a), i * 0.3, z + r * cos(a)]);
  }
  for (let i = 1; i <= 11; i++) {
    const a = PI * i / 18, r = 3.17 + 0.1 * sin(i * 2.1);
    stem.push([d * r * cos(a), 3.82 + r * sin(a), z * cos(i * 0.42)]);
  }
  return stem;
});

function vines(K, rich) {
  for (const stem of STEMS) {
    const curve = new T.CatmullRomCurve3(stem.map((p) => new T.Vector3(...p)));
    K.add(new T.TubeGeometry(curve, rich ? 64 : 40, 0.085, rich ? 6 : 5), H.vine, {});
  }
  // golden pears hang where the boughs cross
  for (const [i, drop] of [[3, 0.5], [6, 0.72], [9, 0.55], [12, 0.8], [15, 0.46]]) {
    const a = PI * i / 18, x = 2.75 * cos(a), y = 3.82 + 2.75 * sin(a) - drop, z = 0.6 * sin(4 * a);
    K.add(cyl(0.012, 0.012, drop, 4), H.vine, { p: [x, y + drop / 2, z] })
      .add(sph(0.17, 8), H.gold, { p: [x, y - 0.2, z] })
      .add(cyl(0.05, 0.14, 0.2, 8), H.gold, { p: [x, y - 0.02, z] });
  }
}

export function furnishGallery(w, p, S, plan, y) {
  // Keep scenery randomness separate from enemy spawns and bridge dressing.
  const R = rng(671 + plan.id.length), pieces = new Map();
  const roses = Array.from({ length: 19 }, (_, i) => {
    const a = PI * i / 18;
    return [3.1 * cos(a), 3.82 + 3.1 * sin(a), 0.8 * sin(4 * a), 0.42 + 0.14 * sin(i * 2.4)];
  });
  for (const { kind, x, z, yaw, scale } of plan.gallery) {
    if (kind === 'cherry') {
      cherryTree(S, w.bloom, R, x, y, z, scale, H.blossom);
      fallenPetals(S, R, x, y + 0.01, z, 1.85, 33);
    } else if (kind === 'fire') {
      brazier(S, x, y, z, scale);
      w.fire(p.x + x, y + 1.3 * scale, p.z + z, 1.4 * scale);
    } else {
      if (!pieces.has(kind)) {
        const K = new Kit();
        if (kind === 'tower') dovecote(K);
        else if (kind === 'pavilion') pavilion(K);
        else if (kind === 'bower') {
          bower(K);
          if (H.vine) vines(K, w.rich);
        }
        else archBay(K, 4.45, 6.26, { frieze: true });
        pieces.set(kind, K);
      }
      const m = place(x, y, z, yaw, scale);
      S.put(pieces.get(kind), m);
      if (kind === 'bower') {
        bloom(w.bloom, R, roses, m, { size: 0.37, thick: w.rich ? 14 : 8, tones: H.blossom });
        if (H.vine) for (const stem of STEMS) vineLeaves(w.bloom, R, stem, m, w.rich ? 46 : 26, H.hedge);
      }
    }
  }
}
