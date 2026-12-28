// The ornaments belong to the high terrace. Everything here is batched
// with the existing stone and blossom, outside the ring used for attacks.
import { T, box, cyl, sph, tor } from './gfx.js';
import { Kit, lathe, place, ribbon, sheet } from './props.js';
import { hawser, spar } from './rigging.js';
import { bloom } from './cherry.js';

const { sin, cos, PI } = Math;
const jade = [0x234336, 0x769178], rose = [0x8f364c, 0xe78a92], amber = [0x844515, 0xf2ae36];
const flat = [PI / 2, 0, 0];

// The first Dawnhart's crown grows out of two trunks grafted onto one
// stump. Fruits hang by the stems under the forks, above the shorter trees.
export function floweringCrown(S, B, R, H, y) {
  const K = new Kit(), m = place(-1.8, y, -25.3, .05), sprigs = [];
  K.add(cyl(1.52, 1.72, .69, 14), H.marble, { p: [0, .35, 0] })
    .add(tor(1.5, .12, 14), H.gold, { p: [0, .67, 0], r: flat });
  for (const sign of [-1, 1]) {
    const arm = (points, r, colour = H.vine) => {
      const path = new T.CatmullRomCurve3(points.map(([x, h, z = 0]) => new T.Vector3(sign * x, h, z)));
      const n = 4 * points.length, g = new T.TubeGeometry(path, n, r, 8), v = new T.Vector3();
      const P = g.attributes.position;
      for (let j = 0; j <= n; j++) {
        const t = j / n, c = path.getPointAt(t), taper = (1 - t) ** .83 + .035;
        for (let i = 9 * j; i < 9 * (j + 1); i++) {
          v.fromBufferAttribute(P, i).sub(c).multiplyScalar(taper).add(c);
          P.setXYZ(i, v.x, v.y, v.z);
        }
      }
      g.computeVertexNormals();
      K.add(g, colour, { tex: ['plank', .85] });
      for (const t of [.62, .72, .83]) {
        const { x, y, z } = path.getPointAt(t);
        sprigs.push([x + R(-.55, .55), y, z, R(.87, 1.33)]);
      }
    };
    arm([[.24, .6], [.4, 3.5, -.14], [1.7, 6.6], [4.93, 7.38, .11], [8.2, 9.8], [10, 12, -.21], [10.6, 14]], .88);
    arm([[1.64, 6.34], [2.86, 8.44, .23], [2.72, 11.27], [1.75, 13.76]], .49);
    arm([[2.8, 9.7], [4.09, 11.42], [4.81, 14.61]], .24, H.iron);
    arm([[4.75, 7.34, .14], [6.1, 9.86], [6.16, 12.2]], .32, H.iron);
    arm([[8.2, 9.8], [11.84, 10.82], [13.6, 13.42]], .26, H.iron);
    for (const [x, h, len] of [[3.9, 7.12, 1.97], [6.69, 8.59, 2.51], [10.07, 10.24, 3.6]]) {
      const u = sign * x;
      spar(K, [u, h, 0], [u, h - len, 0], .048, H.gold);
      K.add(sph(.47, 9), amber, { p: [u, h - len, 0], s: [1, 1.27, 1] })
        .add(tor(.73, .059, 15), H.gold, { p: [u, h - len, 0] });
    }
  }
  K.add(tor(2.31, .14, 32), amber, { p: [0, 8.58, 0] })
    .add(tor(1.91, .064, 32), H.gold, { p: [0, 8.58, 0] });
  S.put(K, m);
  bloom(B, R, sprigs, m, { thick: 23, size: .72, tones: H.blossom });
}

export function lastSeed(S, H, x, y, z, k) {
  const K = new Kit();
  K.add(lathe([[1.3, 0], [1.44, .31], [1, .6], [.64, 2.68], [1.13, 3.16], [1.32, 3.86]], 12),
    H.marble, { tex: ['vein', 1.3] });
  for (const [r, h] of [[1.22, .48], [.68, 2.58], [1.28, 3.7]])
    K.add(tor(r, .11, 12), H.iron, { p: [0, h, 0], r: flat });
  // Two whorls of enamel leaves curling away from the split gold pod.
  for (let i = 0; i < 12; i++) {
    const a = i * PI / 6, tall = i % 2;
    K.add(sheet(4, 9, (u, t) => {
      const f = sin(PI * t), w = (u - .5) * (1.91 * f ** .68 + .06);
      const d = 1 + t * (tall ? 1.55 : 3.1) + .55 * sin(t * PI * 1.6) + Math.abs(w) * .26;
      return [w, 3.23 + (tall ? 5.8 : 3.3) * t + .43 * f, d];
    }), tall ? rose : jade, { r: [0, a, 0], two: true });
  }
  K.add(lathe([[0, 3.4], [1.4, 4.9], [1.75, 6.53], [1.43, 8], [.67, 9.83], [0, 10.92]], 12), amber);
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4;
    K.add(tor(1.8, .074, 20), H.gold, { p: [0, 6.86, 0], s: [1, 2.14, 1], r: [0, a / 2, 0] });
  }
  S.put(K, place(x, y, z, 0, k));
}

// Dress the trellis differently in each grove. Local measurements follow
// the two wooden arches in court_gallery, with the lintel at 3.82 metres.
export function decorateBower(K, H, id) {
  if (id === 'gleaner') {
    const wicker = [0x673f28, 0xb57848];
    K.add(lathe([[0, 1.74], [1.36, 1.74], [1.91, 3.13]], 14), wicker);
    for (let i = 0; i <= 5; i++)
      K.add(tor(1.38 + .11 * i, .091, 14), i === 5 ? H.gold : H.iron, { p: [0, 1.74 + i * .28, 0], r: flat });
    for (let j = 0; j < 8; j++) {
      const a = j * PI / 4;
      spar(K, [1.4 * cos(a), 1.72, 1.4 * sin(a)], [2 * cos(a), 3.16, 2 * sin(a)], .091, wicker);
      if (j % 2 === 0)
        spar(K, [1.89 * cos(a), 3.16, 1.89 * sin(a)], [0, 6.87, 0], .051, H.iron);
      K.add(sph(.56, 8), j % 3 ? rose : amber, { p: [1.23 * cos(a), 3.29, 1.23 * sin(a)] });
      if (j % 2) K.add(sph(.6, 8), amber, { p: [.61 * cos(a), 3.8, .61 * sin(a)] });
    }
  } else if (id === 'banquet') {
    // Scalloped silk and gilded ribs over the feast. The deep valance
    // hangs below the eaves while the ribs follow the curve of the silk.
    const silk = [0x792738, 0xd68674], fold = [0x682735, 0xb4574c];
    for (let i = 0; i < 8; i++) {
      const a = PI * i / 4;
      const panel = (u, t) => {
        const d = 3.11 * (1 - t) + .24, angle = a + u * PI / 4;
        return [d * sin(angle), 6.46 + 3.98 * (t + .12 * sin(PI * t)) + .23 * sin(PI * u) * (1 - t), .75 * d * cos(angle)];
      };
      K.add(sheet(5, 6, panel), i % 2 ? silk : fold, { two: true });
      const hem = (u, v) => {
        const [x, h, z] = panel(u, 0);
        return [x, h - (1 - v) * (.4 + .89 * sin(PI * u)), z];
      };
      K.add(sheet(9, 2, hem), fold, { two: true });
      for (let j = 0; j < 6; j++) {
        spar(K, panel(0, j / 6), panel(0, (j + 1) / 6), .059, H.gold);
        spar(K, hem(j / 6, 0), hem((j + 1) / 6, 0), .065, H.gold);
      }
      ribbon(K, 3.35 * sin(a), 6.07, 2.51 * cos(a), a, 1.09, 0xd3a451, .22);
    }
    K.add(cyl(.085, .43, 1.28, 9), H.iron, { p: [0, 10.98, 0] })
      .add(sph(.23, 8), H.gold, { p: [0, 11.69, 0] });
  } else if (id === 'widow') {
    const silk = [0x803858, 0xb66280];
    for (const side of [-1, 1]) {
      K.add(box(.17, 6.4, .17), H.iron, { p: [side * 3, 7, 0] })
        .add(sph(.24, 8), amber, { p: [side * 3, 10.2, 0] });
      for (const h of [6, 7.4, 8.8]) {
        hawser(K, [side * 3, h, 0], [-side * 3, 10.1, 0], .53, .045, H.gold);
      }
      for (const d of [-1, 1]) {
        const p = [side * 3 + d * .32, 9.08, 0];
        K.add(sph(.45, 8), silk, { p, s: [1, .59, .58], r: [0, 0, d * .34] });
        ribbon(K, p[0] - .17 * d, 9.06, .08, -.34 * d, d === 1 ? 3.56 : 2.31, 0x93375e, .25);
      }
    }
  }
}
