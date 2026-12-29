// 11 · The marks are the same three reliefs set upright in the plinths
// and flush in the paving. Neither the gazes nor their heraldry turn.
import { T, TAU, cyl } from '../gfx.js';
import { Kit, place } from '../props.js';
import {
  BOTH,
  LEAD,
  SLATE,
  ASH,
  PALE,
  BRASS,
  GOLD,
  rod,
  bevel,
  stone,
  disk,
  ring,
  line,
  lozenge,
  foil,
} from './stone.js';
import { arcade } from './bays.js';
import { light } from './heraldry.js';
import { knight } from './guard.js';

const { PI, atan2, cos, sin, hypot } = Math;
export const SIGNS = [
  { name: 'standard', plinth: [0, -23], mark: [0, -6] },
  { name: 'lance', plinth: [20.6, 10.3], mark: [6, 3] },
  { name: 'helm', plinth: [-20.6, 10.3], mark: [-6, 3] },
];

function etch(k, points, col, y = 0.071) {
  const path = new T.Shape(points.map(([x, z]) => new T.Vector2(x, z)));
  k.add(new T.ShapeGeometry(path), col, { p: [0, 0, y], tex: ['vein'] });
}
export function mark(name) {
  const k = new Kit();
  if (name === 'standard') {
    const silk = [
      [-0.59, 0.478],
      [-0.31, 0.64],
      [0.093, 0.443],
      [0.642, 0.535],
      [0.452, 0.079],
      [0.682, -0.319],
      [0.109, -0.408],
      [-0.293, -0.258],
      [-0.571, -0.411],
    ];
    etch(k, silk, 0x9a652c);
    etch(
      k,
      silk.map(([x, y]) => [x * 0.83, y * 0.782]),
      0xd3ac68,
      0.086
    );
    etch(
      k,
      [
        [0.118, 0.484],
        [0.141, -0.416],
        [-0.19, -0.208],
        [-0.24, 0.512],
      ],
      0x835135,
      0.09
    );
    rod(k, [-0.615, -0.692, 0.104], [-0.615, 0.693, 0.104], 0.057, BRASS);
    etch(
      k,
      [
        [-0.767, 0.591],
        [-0.61, 0.865],
        [-0.454, 0.592],
      ],
      0xd6ac63,
      0.152
    );
  } else if (name === 'lance') {
    etch(
      k,
      [
        [-0.91, -0.369],
        [0.432, 0.37],
        [0.553, 0.551],
        [0.96, 0.62],
        [0.677, 0.264],
        [0.479, 0.219],
        [-0.852, -0.526],
      ],
      0xac7f44
    );
    etch(
      k,
      [
        [0.449, 0.326],
        [0.964, 0.609],
        [0.678, 0.264],
      ],
      0xe0bc81,
      0.09
    );
    etch(
      k,
      [
        [-0.628, -0.426],
        [-0.271, -0.652],
        [-0.611, -0.009],
      ],
      0xd1ac63,
      0.087
    );
    rod(k, [-0.693, -0.255, 0.128], [0.571, 0.353, 0.128], 0.022, GOLD);
  } else {
    const dome = [
      [-0.397, -0.679],
      [-0.588, 0.23],
      [-0.413, 0.57],
      [0, 0.726],
      [0.412, 0.57],
      [0.588, 0.23],
      [0.397, -0.679],
      [0, -0.783],
    ];
    etch(k, dome, 0xa37a41);
    etch(
      k,
      dome.map(([x, y]) => [x * 0.84, y * 0.89]),
      0xcdab6e,
      0.08
    );
    etch(
      k,
      [
        [-0.526, 0.217],
        [0.53, 0.217],
        [0.464, 0.037],
        [0.073, -0.063],
        [0, -0.642],
        [-0.082, -0.069],
        [-0.471, 0.046],
      ],
      0x413635,
      0.091
    );
    for (const d of BOTH)
      for (let j = 0; j < 3; j++) {
        const x = d * (0.172 + j * 0.088);
        rod(k, [x, -0.439 + j * 0.021, 0.099], [x + d * 0.024, -0.17, 0.099], 0.022, LEAD);
      }
    rod(k, [0, 0.22, 0.095], [0, 0.697, 0.095], 0.027, BRASS);
  }
  return k;
}

function pedestal(name) {
  const k = new Kit();
  bevel(k, 0, 0, 0, 6, 0.291, 5, 0.452, SLATE);
  bevel(k, 0, 0.279, 0, 5.657, 0.186, 4.684, 0.419, ASH);
  bevel(k, 0, 0.417, 0, 5.509, 1.319, 4.142, 0.238, LEAD);
  bevel(k, 0, 1.65, 0, 5.734, 0.169, 4.436, 0.215, BRASS);
  bevel(k, 0, 1.811, 0, 5.871, 0.231, 4.661, 0.303, PALE);
  stone(k, 0, 1.048, 2.072, 4.502, 1.021, 0.102, PALE, 0, 'vein');
  for (const d of BOTH) {
    for (const t of BOTH) {
      k.add(cyl(0.196, 0.247, 1.247, 7), ASH, { p: [d * 2.476, 1.073, t * 1.891] });
      foil(k, d * 1.684, 1.081, t * 2.162, 0.341, BRASS, 4, 0.041);
    }
    rod(k, [-2.195, 1.049 + d * 0.521, 2.134], [2.195, 1.049 + d * 0.521, 2.134], 0.057, GOLD);
  }
  k.put(mark(name), place(0, 1.074, 2.13, 0, name === 'lance' ? [1.51, 0.722, 0.75] : 0.619));
  return k;
}
function sigil(name) {
  const k = new Kit();
  disk(k, 0, 0, 0.016, 2.35, 0x524636);
  disk(k, 0, 0, 0.022, 2.107, 0xa49374);
  disk(k, 0, 0, 0.026, 1.718, 0x463f3b);
  for (const r of [1.731, 2.046, 2.293]) ring(k, 0, 0, 0.033, r, 0.061, 0xc79954, 56);
  for (let j = 0; j < 20; j++) {
    const a = (TAU * j) / 20;
    lozenge(k, 1.879 * sin(a), 1.879 * cos(a), 0.039, 0.232, 0.199, a, 0x65513a);
  }
  k.put(mark(name), place(0, 0.022, 0, 0, [1.532, 1.531, 0.094], -PI / 2));
  return k;
}

export function witnesses(s, p) {
  for (const {
    name,
    plinth: [x, z],
    mark: [u, v],
  } of SIGNS) {
    const yaw = atan2(u - x, v - z);
    s.model(p, '11 · ' + name, pedestal(name), x, 0, z, yaw);
    s.block(p, x, z, 6, 5, yaw, 4.96);
    knight(s, p, x, 2.042, z, yaw);
    s.model(p, name + ' seal', sigil(name), u, 0, v, 0).castShadow = false;
    const axis = new Kit();
    const a = sin(yaw),
      b = cos(yaw);
    for (const d of BOTH)
      line(
        axis,
        u - 2.42 * a + d * 0.194 * b,
        v - 2.42 * b - d * 0.194 * a,
        x + 2.49 * a + d * 0.194 * b,
        z + 2.49 * b - d * 0.194 * a,
        0.024,
        0.04,
        0x967750
      );
    s.model(p, 'engraved gaze', axis).castShadow = false;
    const answer = new Kit();
    ring(answer, u, v, 0.044, 2.293, 0.074, 0xffd28c, 56);
    for (let j = 0; j < 16; j++) {
      const t = 2.735 + j * 0.716;
      lozenge(answer, u - t * a, v - t * b, 0.045, 0.213, 0.418, yaw, 0xe6aa62);
    }
    const relief = new Kit();
    relief.put(mark(name), place(0, 1.074, 2.16, 0, name === 'lance' ? [1.51, 0.722, 0.75] : 0.619));
    answer.put(relief, place(x, 0, z, yaw));
    const accent = s.model(p, name + ' · answer', answer, 0, 0, 0, 0, false, s.w.glow);
    accent.visible = false;
    s.motion.push(hero => {
      accent.visible = hypot(hero.x - u - p.x, hero.z - v - p.z) < 2.24;
    });
  }
  for (const d of BOTH) {
    arcade(s, p, d * 15.659, -24.214, 0, 1, { chains: 1 });
    arcade(s, p, d * 25.311, -16.518, (-d * PI) / 2, 1, { chains: 1, flags: 2 });
    light(s, p, d * 5.433, 0, -21.837, 1.015);
    light(s, p, d * 15.199, 0, 16.946, 0.899);
  }
}
