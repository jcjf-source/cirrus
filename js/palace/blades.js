// 05 · The Armoury. The downward point has a ridge, two cutting faces
// and a fuller. The iron shutters live in front of the steel on their
// own hinges. The vacant clips remain in the rack when a blade is gone.
import { cyl, tor, sph, pbr } from '../gfx.js';
import { Kit, place, propMat, seeThrough } from '../props.js';
import {
  BOTH,
  SLATE,
  LEAD,
  ASH,
  INK,
  PALE,
  STEEL,
  BRASS,
  GOLD,
  BLOOD,
  WOOD,
  frame,
  surface,
  rib,
  arch,
  bevel,
  lancet,
  rod,
  stone,
  needle,
  foil,
} from './stone.js';
import { arcade } from './bays.js';
import { pair } from './guard.js';
import { lunette, triforium, vault } from './vault.js';
import { hinge } from './hinge.js';
import { light, banner } from './heraldry.js';

const { PI, hypot, min, max, cos, sin } = Math;
// Low, warm bounce off the sill of a recess. Preserve the atlas in
// shadow, especially where one brass clip is visible through another.
export function burnished() {
  const { map, normalMap } = propMat();
  const m = pbr({ map, normalMap }, 'metal');
  m.onBeforeCompile = q => {
    seeThrough(q);
    q.fragmentShader = q.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
        float graze = 1. - abs(dot(normalize(vViewPosition), normal));
        outgoingLight+=diffuseColor.rgb * (vec3(.293, .258, .239)+vec3(.092,.123,.15)*graze*graze);
        #include <opaque_fragment>`
    );
  };
  m.customProgramCacheKey = () => 'ivory-hardware';
  return m;
}
// The recess faces away from the sun. Use the reflected upper windows
// to draw a narrow, shifting line of sky on the raised blade facets.
export function steel() {
  const m = pbr({}, 'metal');
  m.onBeforeCompile = q => {
    seeThrough(q);
    q.fragmentShader = q.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 specRay=reflect(-normalize(vViewPosition),normal);
      float pane=.5+.5*cos(13.*(specRay.x+.43*specRay.z)+.91*vFP.y);
      float slot=smoothstep(.34,.92,pane)*smoothstep(-.8,.28,specRay.y+.25);
      vec3 steelTint=vec3(.664,.808,.99)*(.223+.72*slot);
      float white=smoothstep(.12,.33,diffuseColor.b)*smoothstep(-.25,-.055,diffuseColor.b-diffuseColor.r);
      outgoingLight+=diffuseColor.rgb*(vec3(.265,.204,.136)+steelTint*white);
      #include <opaque_fragment>`
    );
  };
  m.customProgramCacheKey = () => 'ivory-blade';
  return m;
}
export function sword(type = 0) {
  const k = new Kit();
  const w = type === 1 ? 0.152 : 0.129;
  for (const d of BOTH)
    for (const f of BOTH) {
      const V = [
        [0, 0, 0],
        [d * w * 0.714, 0.414, 0],
        [d * w, 2.236, 0],
        [0, 2.313, 0.044 * f],
        [0, 0.36, 0.032 * f],
      ];
      const g = surface(V.flat(), [0, 1, 4, 1, 2, 3, 1, 3, 4], [0, 0, 1, 0.188, 1, 1, 0, 1, 0, 0.18]);
      k.add(g, d === f ? [0xb6c5ca, 0xfff9df] : [0x53616e, 0xabb9be], { two: true, tex: ['vein'] });
    }
  for (const f of BOTH) rod(k, [0, 0.544, 0.034 * f], [0, 2.171, 0.05 * f], 0.009, LEAD, 0.019, 4);
  stone(k, 0, 2.255, 0, w * 1.85, 0.168, 0.117, BRASS);
  k.add(cyl(0.046, 0.069, 0.515, 7), BLOOD, { p: [0, 2.583, 0] });
  for (const d of BOTH) {
    const q = type === 1 ? -0.141 : 0.107;
    rib(
      k,
      [
        [0, 2.306, 0],
        [d * 0.175, 2.298, 0],
        [d * 0.258, 2.252 + q * 0.2, 0],
        [d * 0.315, 2.273 + q, 0],
      ],
      0.04,
      BRASS,
      0.055,
      5
    );
    k.add(sph(0.053, 6), GOLD, { p: [d * 0.315, 2.273 + q, 0] });
  }
  k.add(cyl(0.082, 0.089, 0.106, 8), GOLD, { p: [0, 2.317, 0] });
  k.add(tor(0.077, 0.028, 9), BRASS, { p: [0, 2.889, 0] });
  lancet(k, 0, 2.809, 0, 0.072, 0.225, GOLD);
  for (let i = 0; i < 4; i++) k.add(cyl(0.061, 0.061, 0.022, 6), BRASS, { p: [0, 2.401 + 0.103 * i, 0] });
  return k;
}
function farBlade() {
  const k = new Kit();
  stone(k, 0, 1.32, 0, 0.207, 2.261, 0.091, STEEL);
  stone(k, 0, 2.31, 0, 0.603, 0.089, 0.145, BRASS);
  stone(k, 0, 2.601, 0, 0.076, 0.475, 0.078, LEAD);
  return k;
}

function grille() {
  const k = new Kit();
  for (let i = 0; i <= 7; i++) {
    const x = i * 0.47;
    k.add(cyl(0.043, 0.048, 3.64, 6), LEAD, { p: [x, 1.84, 0] });
    lancet(k, x, 3.448, 0, 0.118, 0.351, i % 2 ? ASH : BRASS);
    if (i < 7) arch(k, x + 0.235, 3.16, 0, 0.232, 0.368, 0.034, ASH, 0.037, 4);
  }
  for (const y of [0.09, 0.418, 2.689, 3.154]) {
    stone(k, 1.652, y, 0, 3.339, 0.091, 0.124, LEAD);
    for (let j = 0; j < 8; j++)
      k.add(cyl(0.042, 0.047, 0.126, 6), BRASS, { p: [j * 0.47, y, 0.02], r: [PI / 2, 0, 0] });
  }
  stone(k, 3.146, 1.591, 0, 0.287, 0.501, 0.187, BRASS);
  for (const d of BOTH) {
    for (const j of BOTH) k.add(sph(0.02, 5), GOLD, { p: [3.146 + d * 0.104, 1.591 + j * 0.206, 0.098] });
    lancet(k, 3.146, 1.462 + d * 0.315, 0.023, 0.088, 0.233, BRASS);
  }
  k.add(cyl(0.037, 0.043, 0.093, 7), INK, { p: [3.146, 1.694, 0.076], r: [PI / 2, 0, 0] });
  stone(k, 3.146, 1.644, 0.103, 0.038, 0.11, 0.038, INK);
  k.add(tor(0.118, 0.023, 11), GOLD, { p: [3.136, 1.524, 0.129] });
  return k;
}

function casework() {
  const k = new Kit();
  bevel(k, 0, 0, 0, 14, 0.429, 4, 0.316, SLATE);
  stone(k, 0, 6.282, -1.452, 13.76, 12.485, 0.44, INK, 0, 'blocks');
  for (const x of [-6.59, -2.219, 2.219, 6.59]) {
    stone(k, x, 7.541, -0.439, 0.53, 14.75, 2.827, SLATE, 0, 'ashlar');
    k.add(cyl(0.227, 0.28, 9.62, 8), ASH, { p: [x, 5, 1.367], tex: ['vein'] });
    for (const y of [0.75, 4.318, 9.416, 10.196, 14.533])
      bevel(k, x, y - 0.164, -0.036, 0.81, 0.325, 3.591, 0.159, PALE);
    for (const y of [1.052, 4.571, 9.211]) k.add(cyl(0.271, 0.286, 0.094, 8), BRASS, { p: [x, y, 1.348] });
    stone(k, x, 12.315, 0.946, 0.41, 4.526, 0.451, ASH);
  }
  for (const [h, t, col] of [
    [0.566, 0.165, ASH],
    [4.245, 0.268, BRASS],
    [9.486, 0.52, ASH],
    [10.033, 0.212, PALE],
    [14.714, 0.541, SLATE],
  ])
    stone(k, 0, h, -0.01, 13.997, t, 3.948, col, 0, 'ashlar');
  for (const x of [-4.475, 0, 4.475]) {
    // A walker on the south bridge sees the reverse first. Give the iron
    // shutters a backing of shuttered niches and the crossed-blade badge.
    stone(k, x, 4.81, -1.683, 4.106, 8.16, 0.036, SLATE, 0, 'blocks');
    for (const d of BOTH) {
      const u = x + d * 1.942;
      k.add(cyl(0.125, 0.141, 9.488, 7), ASH, { p: [u, 4.779, -1.639], tex: ['vein'] });
      for (const y of [0.659, 4.24, 6.75, 9.408]) stone(k, u, y, -1.66, 0.368, 0.144, 0.356, PALE);
      arch(k, x + d * 0.872, 6.693, -1.715, 0.846, 1.273, 0.083, PALE, 0.118, 8);
      for (const y of [1.007, 4.692]) {
        const badge = new Kit();
        rod(badge, [0, -1.278, 0], [0, 0.614, 0], 0.131, ASH, 0.053);
        rod(badge, [0, 0.614, 0], [0, 1.493, 0], 0.052, BRASS);
        rod(badge, [-0.38, 0.726, 0], [0.38, 0.726, 0], 0.061, GOLD);
        badge.add(sph(0.11, 7), GOLD, { p: [0, 1.493, 0] });
        k.put(badge, place(x, y + 1.518, -1.774 - 0.04 * d, 0, 1, 0, 0.722 * d));
      }
    }
    arch(k, x, 6.693, -1.693, 1.912, 2.577, 0.176, ASH, 0.194, 9);
    foil(k, x, 8.452, -1.732, 0.488, BRASS, 4, 0.066);
    for (const y of [1.074, 4.243, 7.817]) stone(k, x, y, -1.71, 3.991, 0.183, 0.129, LEAD, 0, 'plank');
    for (const y of [7.277, 12.263]) {
      arch(k, x, y, 1.126, 2.142, 2.171, 0.253, SLATE, 0.641, 9);
      arch(k, x, y, 1.669, 1.953, 2.111, 0.092, PALE, 0.108, 9);
      arch(k, x, y, 1.719, 1.862, 1.994, 0.043, BRASS, 0.062, 9);
      foil(k, x, y + 1.301, 1.197, 0.462, BRASS, 4, 0.054);
      for (const u of BOTH) arch(k, x + u * 0.932, y + 0.044, 1.27, 0.935, 1.187, 0.068, ASH, 0.071, 7);
    }
    // A high gallery in front of the upper bank. No blades on the walk.
    stone(k, x, 10.973, 1.613, 4.18, 0.144, 0.291, PALE);
    for (let j = 0; j < 8; j++) {
      const u = x + (j - 3.5) * 0.482;
      stone(k, u, 10.512, 1.633, 0.092, 0.898, 0.151, ASH);
      if (j < 7) arch(k, u + 0.241, 10.584, 1.633, 0.239, 0.345, 0.041, SLATE, 0.076, 4);
    }
    for (const y of [0.689, 4.518, 10.187]) {
      for (const dy of [0, 2.006]) {
        stone(k, x, y + dy, -0.671, 4.116, 0.195, 0.844, WOOD, 0, 'plank');
        stone(k, x, y + dy + 0.066, -0.242, 4.117, 0.062, 0.109, BRASS);
      }
      for (let j = 0; j < 5; j++) {
        const u = x + (j - 2) * 0.769;
        // A shallow V cradle under the tip, two offset jaws near the
        // guard. Keep the socket behind the sweep of the hinged grille.
        stone(k, u, y + 0.129, -0.359, 0.399, 0.13, 0.369, BRASS);
        stone(k, u, y + 0.202, -0.36, 0.351, 0.026, 0.337, GOLD);
        stone(k, u, y + 0.217, -0.337, 0.222, 0.035, 0.155, INK);
        stone(k, u, y + 0.032, -0.174, 0.374, 0.223, 0.068, BRASS);
        stone(k, u, y + 1.946, -0.202, 0.274, 0.295, 0.119, BRASS);
        stone(k, u, y + 1.824, -0.211, 0.183, 0.161, 0.099, GOLD);
        if (y < 1) {
          stone(k, u, y + 1.132, -1.158, 0.717, 2.368, 0.152, WOOD, 0, 'plank');
          arch(k, u, y + 1.183, -1.058, 0.262, 0.454, 0.037, BRASS, 0.028, 5);
        }
        for (const d of BOTH) {
          const a = u + 0.15 * d;
          stone(k, a, y + 2.105, -0.218, 0.068, 0.19, 0.294, BRASS);
          k.add(cyl(0.047, 0.052, 0.133, 6), GOLD, { p: [a, y + 2.105, -0.108], r: [PI / 2, 0, 0] });
          if (y < 1) {
            k.add(cyl(0.026, 0.032, 0.055, 6), GOLD, { p: [a, y + 0.04, -0.132], r: [PI / 2, 0, 0] });
            rod(k, [a, y + 0.197, -0.231], [a - d * 0.034, y + 0.347, -0.302], 0.039, GOLD, 0.022);
          }
          rod(k, [a, y + 2.184, -0.18], [a, y + 2.258, -0.309], 0.033, GOLD);
        }
      }
    }
  }
  return k;
}

function armoury(s, p, x, z, a, sequence) {
  const at = frame(p.x + x, p.y, p.z + z, a);
  s.repeat('05 · blade screen', casework, place(...at(0, 0, 0), a), { cut: 0.153, mat: s.sheen });
  s.block(p, x, z, 14, 4, a, 14.986);
  for (const d of BOTH)
    banner(s, p, x + cos(a) * 6.728 * d + sin(a) * 2.063, 9, z - sin(a) * 6.728 * d + cos(a) * 2.063, a, 0.622, true);
  for (let i = -1; i <= 1; i++) {
    for (const [row, y] of [0.802, 4.628, 10.32].entries()) {
      for (let j = 0; j < 5; j++) {
        if ((j === sequence && row === 1 && i === 0) || (row === 0 && sequence === 1 && i === -1)) continue;
        const x = i * 4.475 + (j - 2) * 0.769,
          type = (j + row + sequence) % 2;
        s.repeat(type ? 'Arming sword' : 'Longsword', () => sword(type), place(...at(x, y, -0.312), a), {
          cut: 0.059,
          mat: s.steel,
          far: farBlade,
          reach: 182,
        });
      }
      if (row === 2) continue;
      const pos = at(4.475 * i - 1.645, y - 0.157, 0.117);
      if (i !== -1 || row !== 0) {
        s.repeat('Iron lattice', grille, place(...pos, a), { cut: 0.122, reach: 149, mat: s.sheen });
      } else {
        const panel = s.model(
          p,
          '05 · swinging grille',
          grille(),
          pos[0] - p.x,
          pos[1] - p.y,
          pos[2] - p.z,
          a,
          true,
          s.sheen
        );
        const swing = (110 * PI) / 180;
        const body = hinge(pos[0], pos[2], 3.32, 0.12, 1, a, a - swing);
        s.w.solids.push(body);
        let angle;
        s.motion.push(hero => {
          const d = hypot(pos[0] - hero.x, pos[2] - hero.z);
          const t = min(1, max(0, (19 - d) / 10));
          const next = a - swing * (t * t * (3 - 2 * t));
          if (next === angle) return;
          panel.rotation.y = angle = next;
          panel.updateMatrixWorld();
          body.turn(next);
        });
      }
    }
  }
}

export function bladeHall(s, p) {
  // Mirror the room plan in depth for the southern approach. The swords
  // and their grips remain right-handed. Leave the staggered exits open.
  armoury(s, p, -22, 8, PI / 2, 1);
  armoury(s, p, 22, -12, -PI / 2, 2);
  armoury(s, p, -6, 22, PI, 0);
  // The cases carry a continuous, balustraded gallery. The two long
  // spans frame the carpet and the iron gate without a foot on either.
  for (const q of BOTH) {
    arcade(s, p, q * 18.5, -25.61, 0, 1, { flags: 2, chains: 2, tops: 0 });
    light(s, p, q * (q === 1 ? 9.26 : 16.798), 0, q === 1 ? 20.47 : 16.924, 1.18);
    light(s, p, q * (q === 1 ? 16.732 : 11.432), 0, -19.464, 0.946);
  }
  arcade(s, p, 22.5, 14, -PI / 2, 2, { flags: 2, chains: 1, tops: 0 });
  arcade(s, p, -22.5, 22, PI / 2, 0, { tops: 0 });
  pair(s, p, -19.16, -19.9, PI / 2, { fine: false });
  pair(s, p, 18.875, 15.48, -PI / 2, { fine: true });
  const links = [
    [
      [-22.5, -25.61],
      [-22, 1],
    ],
    [
      [-22, 15],
      [-22.5, 22],
    ],
    [
      [-22.5, 22],
      [-13, 22],
    ],
    [
      [1, 22],
      [22.5, 22],
    ],
    [
      [22.5, 6],
      [22, -5],
    ],
    [
      [22, -19],
      [22.5, -25.61],
    ],
  ];
  for (const [from, to] of links) triforium(s, p, from, to, { lights: from[0] === 1 ? 0 : 4.939 });
  for (const d of BOTH) lunette(s, p, d * 22.5, -1.805, (-d * PI) / 2, 23.805, 14.873, 14.88);
  // The span over the departing carpet is an open lantern from which
  // one can see both ends of the long walk to the tilt.
  const lintel = new Kit();
  arch(lintel, 0, 9, 0, 14.5, 5.448, 0.465, ASH, 1.098, 14);
  arch(lintel, 0, 9, 1.126, 14.11, 5.135, 0.149, PALE, 0.224, 14);
  s.model(p, 'Crown of the armoury', lintel, 0, 0, -25.61);
  for (const q of [-1, 1]) banner(s, p, 14.49 * q, 12.393, -24.218, 0, 0.998);
  vault(s, p, 0, -1.805, 22.5, 23.805, 14.873, 14.88);
}

export function armourer(s, p) {
  for (const d of BOTH) {
    const x = d * 3.65;
    const k = new Kit();
    bevel(k, 0, 0, 0, 4.64, 0.376, 1.49, 0.311, ASH);
    for (const u of BOTH) needle(k, 2.069 * u, 0.346, 0, 0.36, 4.227);
    stone(k, 0, 1.395, 0, 4.285, 0.208, 0.31, LEAD);
    stone(k, 0, 2.38, 0, 4.285, 0.214, 0.271, BRASS);
    for (let i = -2; i <= 2; i++) {
      k.put(sword(i % 2 === 0 ? 0 : 1), place(i * 0.761, 0.421, 0.177));
    }
    s.model(p, 'Reserve blades', k, x, 0, 6.322 * d, d === 1 ? PI : 0);
    s.block(p, x, d * 6.322, 4.64, 1.49, 0, 3.77);
  }
  light(s, p, 6.14, 0, 0, 0.91);
}
