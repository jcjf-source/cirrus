// C · The stone surround has no moving children. Each pan keeps its own
// vertical axis while the beam turns about the gilded overhead bearing.
import { cyl, tor, sph } from '../gfx.js';
import { Kit, place } from '../props.js';
import { scales } from '../ivory_models.js';
import { pair } from './guard.js';
import { fittings } from './weights.js';
import {
  BOTH,
  LEAD,
  SLATE,
  INK,
  ASH,
  PALE,
  BRASS,
  GOLD,
  arch,
  rod,
  stone,
  needle,
  lancet,
  frame,
  bevel,
  foil,
  lintel,
  rib,
} from './stone.js';
import { arcade, span } from './bays.js';
import { light } from './heraldry.js';

const { PI } = Math;
export function balanceFrame() {
  const k = new Kit();
  bevel(k, 0, 0, 0, 12, 0.18, 4.4, 0.47, SLATE);
  for (let i = 0; i < 13; i++)
    for (let j = 0; j < 5; j++)
      stone(
        k,
        (i - 6) * 0.816,
        0.173,
        (j - 2) * 0.82,
        0.808,
        0.097,
        0.805,
        (i + j) % 2 ? 0xbfb098 : 0x312c2d,
        0,
        'vein'
      );
  for (const d of BOTH) {
    const x = d * 5.75;
    stone(k, x, 5.21, 0, 0.465, 10.41, 3.39, LEAD, 0, 'blocks');
    for (const y of [0.32, 0.62, 6.848, 7.023, 10.04]) bevel(k, x, y, 0, 0.479, 0.172, 4.145, 0.121, ASH);
    for (const f of BOTH) {
      k.add(cyl(0.229, 0.25, 6.974, 8), SLATE, { p: [x, 3.784, 1.671 * f], tex: ['vein'] });
      for (const y of [0.923, 1.166, 6.25, 6.41]) k.add(cyl(0.249, 0.25, 0.068, 8), BRASS, { p: [x, y, 1.671 * f] });
      rod(k, [x, 0.681, f * 1.921], [x, 7.122, f * 1.921], 0.063, PALE);
      needle(k, x, 8.928, 1.539 * f, 0.209, 2.072);
      lintel(k, [4.357 * d, 9.418, 1.479 * f], [x, 6.21, f * 1.479], 0.194, 0.206, PALE);
      for (let j = 0; j < 4; j++) {
        const y = 8.336 + j * 0.557;
        stone(k, 4.981 * d, y, f * 1.378, 0.736, 0.071, 0.29, SLATE);
      }
    }
  }
  // The fillets rise clear of the beam even at either nine degree limit.
  arch(k, 0, 7.3, 0, 5.75, 3.071, 0.25, SLATE, 1.526, 15);
  for (const f of BOTH) {
    arch(k, 0, 7.3, f * 1.464, 5.687, 2.892, 0.155, PALE, 0.209, 13);
    arch(k, 0, 7.3, f * 1.683, 5.81, 3.159, 0.053, BRASS, 0.097, 13);
    for (const d of BOTH) {
      for (let j = 1; j <= 5; j++) {
        const x = 5.482 - j * 0.933,
          y = 7.3 + 3.281 * Math.sqrt(1 - (x / 5.965) ** 2) * (1 - (0.24 * x) / 5.965);
        const h = 10.756 - y;
        stone(k, x * d, y + h * 0.5, 1.396 * f, 0.557, h, 0.262, SLATE, 0, 'vein');
        lancet(k, x * d, y - 0.22, 1.558 * f, 0.142, 0.676, BRASS, 0.32);
      }
    }
  }
  stone(k, 0, 10.767, 0, 12, 0.278, 3.586, SLATE, 0, 'ashlar');
  stone(k, 0, 10.955, 0, 12, 0.086, 3.674, BRASS);
  bevel(k, 0, 9.839, 0, 0.916, 1.139, 4.019, 0.132, BRASS);
  for (const f of BOTH) {
    foil(k, 0, 10.376, 2.037 * f, 0.352, GOLD, 5, 0.062);
    rod(k, [0, 9.792, 0.678 * f], [0, 7.626, 0.678 * f], 0.044, BRASS);
    k.add(tor(0.316, 0.071, 14), BRASS, { p: [0, 7.626, 0.678 * f] });
  }
  k.add(cyl(0.133, 0.133, 1.725, 8), GOLD, { p: [0, 7.626, 0], r: [PI * 0.5, 0, 0] });
  return k;
}

// The notches are decimetres. Read the whole metres from either face,
// outwards from the zero pin. The bevelled ends project to ten metres.
function rule() {
  const k = new Kit(),
    h = 1.367;
  stone(k, 0, h, 0, 18.92, 0.369, 0.273, BRASS, 0, 'vein');
  for (const f of BOTH) {
    for (const d of BOTH) rod(k, [-9.414, h + d * 0.177, f * 0.129], [9.414, h + d * 0.177, f * 0.129], 0.032, GOLD);
    stone(k, 0, h - 0.034, f * 0.141, 18.686, 0.014, 0.017, ASH);
    // Incise the digits, including the marked side facing the checker sill.
    const digit = (i, str) => {
      const stroke = (u, v, x, y) =>
        rod(k, [i + u * f, h + v, f * 0.149], [i + x * f, h + y, f * 0.149], 0.009, INK, 0.009, 5);
      let p = -0.5 * Array.from(str).reduce((sum, c) => sum + (c === 'I' ? 0.054 : 0.107), 0);
      for (const c of str) {
        if (c === 'I') stroke(p + 0.027, -0.055, p + 0.027, -0.136);
        else {
          const a = p + 0.013,
            b = p + 0.094;
          stroke(a, -0.055, c === 'X' ? b : p + 0.054, -0.138);
          stroke(b, -0.055, c === 'X' ? a : p + 0.054, -0.138);
        }
        p += c === 'I' ? 0.054 : 0.107;
      }
    };
    const marks = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
    for (const d of BOTH) {
      marks.forEach((label, i) => digit((i + 1) * d, label));
      for (let i = 0; i < 9; i++) k.add(sph(0.019, 6), GOLD, { p: [d * (i + 0.5), h - 0.097, 0.143 * f] });
    }
  }
  for (let i = -93; i <= 93; i++) {
    const height = i % 10 === 0 ? 0.181 : i % 5 === 0 ? 0.128 : 0.072;
    stone(k, 0.1 * i, h + 0.145 - height * 0.5, 0, i % 10 ? 0.013 : 0.029, height, 0.302, INK);
  }
  for (const d of BOTH) {
    const a = [d * 9.32, h, 0],
      b = [d * 9.542, h, 0],
      tip = [d * 9.997, h, 0];
    rod(k, a, b, 0.112, BRASS, 0.244, 6);
    rod(k, b, tip, 0.244, GOLD, 0.003, 6);
    k.add(tor(0.171, 0.038, 10), BRASS, { p: [d * 9.392, h, 0], r: [0, PI / 2, 0] });
    for (const t of BOTH) {
      rod(k, [d * 9.409, h, t * 0.112], [d * 9.915, h, t * 0.042], 0.049, ASH, 0.016);
      rod(k, [d * 9.32, h + t * 0.073, 0], [d * 9.161, h + t * 0.317, 0], 0.072, GOLD, 0.007);
    }
  }
  for (const x of [-8.548, 0, 8.548]) {
    bevel(k, x, 0, 0, 0.692, 0.156, 0.683, 0.122, SLATE);
    bevel(k, x, 0.148, 0, 0.582, 0.109, 0.554, 0.137, ASH);
    k.add(cyl(0.108, 0.182, 1.025, 8), BRASS, { p: [x, 0.731, 0] });
    for (const [y, r] of [
      [0.294, 0.233],
      [0.396, 0.202],
      [0.829, 0.173],
      [1.146, 0.185],
    ])
      k.add(cyl(r, r + 0.011, 0.051, 8), GOLD, { p: [x, y, 0] });
    for (const d of BOTH) {
      for (const t of BOTH)
        rod(k, [x + d * 0.093, 0.289, 0.085 * t], [x + d * 0.068, 0.949, 0.072 * t], 0.046, LEAD, 0.031);
      rib(
        k,
        [
          [x, 0.563, 0],
          [x + d * 0.133, 0.826, 0],
          [x + d * 0.371, 1.021, 0],
          [x + d * 0.739, 1.116, 0],
          [x + d * 0.946, 1.112, 0],
          [x + d * 1.026, 1.167, 0],
        ],
        0.054,
        BRASS,
        0.083
      );
      k.add(tor(0.129, 0.029, 12), GOLD, { p: [x + d * 0.244, 1.023, 0] });
      if (x !== 0) continue;
      bevel(k, 0, 1.083, d * 0.143, 0.236, 0.559, 0.131, 0.042, BRASS);
      k.add(tor(0.143, 0.027, 13), LEAD, { p: [0, h, d * 0.202] });
      k.add(sph(0.079, 10), GOLD, { p: [0, h, d * 0.271] });
      // Pendulous point below the datum.
      lancet(k, 0, 0.639, d * 0.217, 0.057, 0.494, GOLD, 0.318);
    }
  }
  return k;
}

// The second order of piers takes the outward thrust of the roof.
// Two heavy chains descend from the gable, just in front of the beam.
function gable() {
  const k = new Kit();
  for (const d of BOTH) {
    const x = d * 9.128;
    bevel(k, x, 0, -0.172, 1.732, 0.273, 6.656, 0.235, SLATE);
    bevel(k, x, 0.259, -0.258, 1.588, 0.216, 6.323, 0.199, ASH);
    for (const f of BOTH) {
      const z = f * 2.495;
      bevel(k, x, 0.445, z, 1.373, 0.334, 1.502, 0.164, SLATE);
      stone(k, x, 3.323, z, 0.888, 5.21, 1.09, LEAD, 0, 'blocks');
      for (const t of BOTH)
        rod(k, [x + 0.352 * t, 0.71, z + 0.423 * f], [x + 0.352 * t, 5.711, z + 0.423 * f], 0.178, ASH, 0.131);
      for (const y of [0.834, 1.076, 4.958, 5.796]) bevel(k, x, y, z, 1.16, 0.162, 1.337, 0.166, y < 5 ? BRASS : ASH);
      needle(k, x, 5.921, z, 0.59, 4.028, SLATE);
      rod(k, [x, 5.662, z], [d * 7.52, 7.891, z * 0.785], 0.32, SLATE, 0.272);
      rod(k, [x, 6.018, z + f * 0.111], [d * 7.591, 8.517, z * 0.911], 0.077, PALE, 0.079);
      // Behind the arch, a second chord braces the full depth of the case.
      for (const [start, tip, width, col] of [
        [11.262, 15.819, 0.421, SLATE],
        [11.608, 15.958, 0.082, BRASS],
        [10.871, 15.51, 0.118, PALE],
      ]) {
        lintel(k, [7.515 * d, start, 2.138 * f], [0, tip, 2.138 * f], width, 0.453, col);
      }
      for (let i = 0; i < 4; i++) {
        const u = 1.716 + 1.468 * i;
        const h = 15.894 - 0.612 * u;
        k.add(sph(0.159, 8), BRASS, { p: [u * d, h, f * 2.377] });
      }
      const curve = [
        [0.371, 14.001],
        [1.069, 13.329],
        [1.688, 12.269],
        [2.626, 11.771],
        [3.338, 11.516],
        [4.017, 11.593],
        [4.742, 11.957],
        [5.478, 12.572],
      ];
      rib(
        k,
        curve.map(([x, y]) => [x * d, y, 2.142 * f]),
        0.123,
        ASH,
        0.189
      );
      foil(k, d * 2.403, 12.898, 2.184 * f, 0.592, SLATE, 4, 0.071);
    }
    // Four-measure chain, in front of the travel of either lifted pan.
    const L = 22;
    const sag = t => 12.778 - 3.951 * t - 6.694 * t * (1 - t);
    let last;
    for (let j = 0; j <= L; j++) {
      const t = j / L;
      const u = (0.24 + 7.212 * t) * d,
        h = sag(t);
      const pt = [u, h, 2.406];
      const pitch = Math.atan2(-10.645 + 13.388 * t, 7.212 * d);
      if (last) rod(k, last, pt, 0.031, BRASS, 0.031, 4);
      last = pt;
      const link = new Kit();
      const aspect = Math.hypot(7.212, 13.388 * t - 10.645) / L;
      link.add(tor(0.117, 0.034, 9), j % 2 ? BRASS : GOLD, {
        r: [j % 2 ? 0 : PI / 2, 0, 0],
        s: [aspect / 0.192, 1, 1],
      });
      k.put(link, place(...pt, 0, 1, 0, pitch));
    }
    for (const [u, h] of [
      [0.24, 12.778],
      [7.452, 8.827],
    ]) {
      rod(k, [d * u, h, 1.761], [d * u, h, 2.539], 0.086, LEAD, 0.135);
      k.add(tor(0.209, 0.063, 14), GOLD, { p: [d * u, h, 2.477] });
    }
    lancet(k, x, 3.015, 3.055, 0.166, 2.039, BRASS);
  }
  stone(k, 0, 15.57, 0, 0.542, 0.529, 4.68, SLATE);
  for (const f of BOTH) {
    k.add(tor(0.637, 0.109, 19), LEAD, { p: [0, 14.94, f * 2.165] });
    foil(k, 0, 14.945, f * 2.416, 0.587, BRASS, 5, 0.064);
    lancet(k, 0, 13.078, f * 2.532, 0.209, 2.531, GOLD, 0.437);
  }
  return k;
}

export function balance(s, p, x, z, a, royal = false) {
  const k = royal ? 1.31 : 1;
  const at = frame(p.x + x, p.y, p.z + z, a);
  const [u, h, v] = at(0, 0, 0);
  s.repeat('C · balance frame', balanceFrame, place(u, h, v, a, k), { cut: 0.157, mat: s.sheen });
  const first = s.w.g.children.length;
  // The original balance already has wire supports as well as solid
  // pans. Beyond the adjacent bay those three wires stand in for the
  // individual chain links. Never change the pivot or the animation.
  const counts = [];
  scales(s.w, u, h, v, royal ? 1.61 : 1.23, royal ? 0 : 1.7, a, (base, beam, pan) => {
    counts.push(base.idx.length, beam.idx.length, pan.idx.length, pan.idx.length);
    fittings(base, beam, pan);
  });
  const pieces = [];
  const names = ['spindle', 'beam', 'left pan', 'right pan'];
  for (const [i, node] of s.w.g.children.slice(first).entries()) {
    node.name = p.stop + ' · ' + names[i];
    const mesh = node.isMesh ? node : node.children[0];
    mesh.material = s.sheen;
    pieces.push(mesh.geometry);
  }
  s.detail.push((_, eye, range) => {
    const far = Math.hypot(eye.x - u, eye.z - v) > Math.max(45, range * 1.38) + 7 * k;
    for (let i = 0; i < pieces.length; i++) {
      const g = pieces[i];
      g.setDrawRange(0, far ? counts[i] : g.index.count);
    }
  });
  s.block(p, x, z, 12 * k, 4.4 * k, a, 11 * k);
  if (royal) {
    const local = frame(x, 0, z, a);
    s.model(p, '07 · lance and rule', rule(), ...local(0, 0, 3.151), a, true, s.sheen);
    const [tx, , tz] = local(0, 0, 3.151);
    s.block(p, tx, tz, 19.99, 0.683, a, 1.667);
    s.model(p, '07 · gable', gable(), x, 0, z, a);
    for (const d of BOTH) {
      const [bx, , bz] = local(d * 9.128, 0, -0.172);
      s.block(p, bx, bz, 1.732, 6.656, a, 9.957);
    }
  }
}

// Two vaulted corners to either hand. The straight crossings are bound
// with chain instead, each with a plumb weight over the centre of the road.
function chain(far = false) {
  const k = new Kit();
  for (const d of BOTH) {
    const arc = t => [d * 8.392 * t, 11.641 + 2.733 * t * t, 0];
    let prev = arc(0);
    for (let i = 1; i <= 12; i++) {
      const pt = arc(i / 12);
      rod(k, prev, pt, far ? 0.119 : 0.071, LEAD, far ? 0.119 : 0.071, 5);
      prev = pt;
    }
    if (far) continue;
    for (let j = 0; j < 24; j++) {
      const t = (j + 0.5) / 24;
      const link = new Kit();
      link.add(tor(0.126, 0.032, 7), j % 4 ? BRASS : GOLD, {
        r: [j % 2 ? PI / 2 : 0, 0, 0],
        s: [1.74 + 0.332 * t * t, 1, 1],
      });
      k.put(link, place(...arc(t), 0, 1, 0, Math.atan2(5.466 * t, d * 8.392)));
    }
    const x = d * 8.284;
    rod(k, [x, 14.356, -1.302], [x, 14.356, 1.312], 0.129, BRASS);
    for (const f of BOTH) k.add(tor(0.352, 0.056, 11), GOLD, { p: [x, 14.356, f * 1.322] });
  }
  k.add(tor(0.447, 0.09, 13), BRASS, { p: [0, 11.348, 0] });
  lancet(k, 0, 9.885, 0, 0.221, 1.246, GOLD, 0.226);
  return k;
}
export function gauge(s, p) {
  balance(s, p, 0, 23, PI, true);
  const tie = m => s.repeat('07 · the plummet', chain, m, { far: () => chain(true), cut: 0.106, detail: 0.829 });
  tie(place(p.x, p.y, p.z - 23.35, 0, [10.03 / 8.397, 1.035, 1]));
  for (const d of BOTH) {
    tie(place(p.x + d * 24.167, p.y, p.z, PI / 2));
    span(s, p, d * 18.03, -23.35, d * 24.167, -16.397);
    span(s, p, d * (15.27 + 4 * Math.cos(0.295)), 22.48 - 4 * Math.sin(0.295), d * 24.167, 16.397);
    for (const sign of BOTH) {
      arcade(s, p, d * 24.167, 12.397 * sign, (-d * PI) / 2, 1, { chains: 1, flags: 2 });
      pair(s, p, d * 20.301, 12.397 * sign, (-d * PI) / 2, { fine: false });
      light(s, p, 15.48 * d, 0, 16.49 * sign, 1.152);
    }
    arcade(s, p, 15.27 * d, 22.48, PI + d * 0.295, 1, { chains: 1, tops: 1 });
    arcade(s, p, 14.03 * d, -23.35, 0, 1, { flags: 1, tops: 1 });
  }
}
