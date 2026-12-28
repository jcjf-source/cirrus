// The upper terrace uses the same textured marble, cloth and blossom as
// the rest of the island. Add to its batches, never to the collision list.
import { T, cyl, box, tor, sph, rng } from './gfx.js';
import { Kit, place, ribbon } from './props.js';
import { bloom, cherryTree, vineLeaves } from './cherry.js';
import { floweringCrown, lastSeed, decorateBower } from './orchard_canopy.js';
import { H, archBay, pillar, brazier, fallenPetals, hedge, cypress, fountain, chain } from './halcyon.js';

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
  if (plan.orchard) glade(w, S, p.gallery, y);
  else quay(w, S, p, y);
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
          if (H.vine) {
            vines(K, w.rich);
            decorateBower(K, H, plan.id);
          }
        } else archBay(K, 4.45, 6.26, { frieze: true });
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

function glade(w, S, { id, wall, crowns }, y) {
  const R = rng(901 + id.length), B = w.bloom;
  // The bank has a clipped outside and an irregular, flowering inner edge.
  for (let i = 1; i < wall.length; i++) {
    const a = wall[i - 1], b = wall[i];
    hedge(S, B, R, a.x * 0.987, a.z * 0.987, b.x * 0.987, b.z * 0.987, y, R(0.6, 1.1), 0.86);
  }
  const bushes = [];
  for (let i = 0; i < 75; i++) {
    const a = wall[0].o + (wall.at(-1).o - wall[0].o) * (i + 0.5) / 75;
    const d = R(19.64, 20.3), x = -d * sin(a), z = -d * cos(a);
    const r = 0.54 + 0.14 * cos(a * 23);
    S.add(sph(r, 7), H.hedge, { p: [x, y - 0.05, z], s: [1.22, 0.78, 1.1] });
    if (i % 6 !== 0) bushes.push([x, y + r * 0.54, z, r * 0.87]);
  }
  bloom(B, R, bushes, place(0, 0, 0), { size: 0.39, thick: w.rich ? 16 : 9, tones: H.blossom });
  if (id === 'stag') floweringCrown(S, B, R, H, y);
  for (const { o, d } of crowns) {
    const x = -(d - 1.4) * sin(o), z = -(d - 1.4) * cos(o);
    for (const s of [-1, 1]) {
      const a = o + s * 0.062;
      cypress(S, B, R, -(d - 2.6) * sin(a), y, -(d - 2.6) * cos(a), R(3.5, 5.3));
    }
    if (id === 'pippin' && (Math.abs(o) < .25 || Math.abs(o) > .95))
      lastSeed(S, H, x, y, z, Math.abs(o) < .25 ? 1.16 : .7);
    else if (id === 'banquet' || id === 'widow') fountain(S, x, y, z, 0.87);
    else if (id !== 'stag' || Math.abs(o) > .25)
      cherryTree(S, B, R, x, y, z, R(1.43, 2.07), H.blossom);
    fallenPetals(S, R, x, y + 0.02, z, 1.4, 24);
  }
}

// The two harbour wings have working fountains, mooring chains and tall
// signal flags. Each landing carries the insignia of its own court.
function quay(w, S, p, y) {
  const { id, shape: [width, depth, half, tip] } = p.gallery;
  const colours = { pascal: 0x344969, doves: 0x7a2e37, guest: 0x176469, parasol: 0xa25a6e, aurelienne: 0x644069 };
  const cloth = colours[id] ?? 0x314453;
  const standard = (x, z, h) => {
    pillar(S, x, z, h, 0.41, y);
    S.add(box(2.94, 0.13, 0.14), H.gold, { p: [x, y + h - 1.3, z + 0.54] })
      .add(cyl(0.09, 0.28, 1.15, 8), H.gold, { p: [x, y + h + 0.57, z] })
      .add(sph(0.23, 8), H.gold, { p: [x, y + h + 1.16, z] });
    ribbon(S, x, y + h - 1.3, z + 0.58, 0, 4.15, cloth, 1.88);
    for (const s of [-1, 1]) ribbon(S, x + s * 1.01, y + h - 1.3, z + 0.58, 0, 4.75, 0xd7ab50, 0.13);
  };
  for (const s of [-1, 1]) {
    const x = s * (width - 3.2), z = -depth + 3.3;
    const height = id === 'aurelienne' ? 10 : 7;
    standard(s * (half - 1.1), -depth - tip + 1.2, height);
    standard(x, z - 0.82, height + 0.65);
    const end = s > 0 ? -width * 0.32 - 0.63 : -2;
    const side = s * (width - 0.85);
    for (const v of [end, z]) {
      S.add(cyl(0.39, 0.54, 2.2, 12), H.iron, { p: [side, y + 1.1, v] })
        .add(cyl(0.55, 0.56, 0.2, 12), H.gold, { p: [side, y + 2.2, v] });
    }
    chain(S, [side, y + 2, z], [side, y + 2, end], 2.6);
    if (id === 'pascal' || id === 'aurelienne') {
      for (let i = 0; i < 8; i++) {
        const h = 0.29 * (i + 1), t = z + 0.71 * (7 - i);
        S.add(box(4.25, h, 0.72), i % 2 ? H.stone : H.marble, { p: [x, y + h / 2, t], tex: ['vein', 0.6] })
          .add(box(4.33, 0.066, 0.1), H.gold, { p: [x, y + h, t + 0.32] });
      }
      brazier(S, x, y + 2.32, z, 1.45);
      w.fire(p.x + x, y + 4.2, p.z + z, 1.85);
    } else if (id === 'parasol') {
      const K = new Kit();
      pavilion(K);
      S.put(K, place(x - 1.2 * s, y, z + 3.7, 0, 1.18));
    } else if (id === 'doves') {
      const K = new Kit();
      dovecote(K);
      S.put(K, place(x, y, z + 3.5, 0, 1.27));
    } else fountain(S, x - 1.38 * s, y, z + 2.34, 1.52);
  }
}
