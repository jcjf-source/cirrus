// C · The stone surround has no moving children. Each pan keeps its own
// vertical axis while the beam turns about the gilded overhead bearing.
import { cyl, tor, sph } from '../gfx.js';
import { Kit, place } from '../props.js';
import { scales } from '../ivory_models.js';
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
import { arcade } from './bays.js';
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

function rule() {
  const k = new Kit();
  const h = 1.367;
  stone(k, 0, h, 0, 18.92, 0.349, 0.277, BRASS);
  for (const d of BOTH) {
    for (const t of BOTH) {
      rod(k, [-9.5, h + d * 0.17, t * 0.142], [9.5, h + d * 0.17, t * 0.142], 0.037, GOLD);
      rod(k, [d * 9.27, h, 0], [d * 9.99, h, 0], 0.186, ASH, 0.012, 5);
    }
    for (const y of [-0.061, 0.126]) lancet(k, d * 9.147, h + y, 0, 0.119, 0.15, GOLD);
  }
  for (let i = -48; i <= 48; i++) {
    const x = 0.192 * i;
    const height = i % 8 === 0 ? 0.286 : i % 4 === 0 ? 0.2 : 0.107;
    stone(k, x, h + 0.137 - height * 0.5, 0, i % 8 ? 0.023 : 0.042, height, 0.305, INK);
  }
  for (const x of [-8.548, 0, 8.548]) {
    bevel(k, x, 0, 0, 0.692, 0.228, 0.824, 0.131, SLATE);
    k.add(cyl(0.099, 0.172, 1.06, 8), BRASS, { p: [x, 0.703, 0] });
    for (const d of BOTH)
      rib(
        k,
        [
          [x, 0.571, 0],
          [x + d * 0.129, 0.853, 0],
          [x + d * 0.471, 1.021, 0],
          [x + d * 0.882, 1.168, 0],
        ],
        0.053,
        BRASS,
        0.065,
        6
      );
    k.add(sph(0.139, 9), GOLD, { p: [x, 1.169, 0] });
  }
  return k;
}

export function balance(s, p, x, z, a, royal = false) {
  const k = royal ? 1.31 : 1;
  const at = frame(p.x + x, p.y, p.z + z, a);
  const [u, h, v] = at(0, 0, 0);
  s.repeat('C · balance frame', balanceFrame, place(u, h, v, a, k), { cut: 0.157 });
  const first = s.w.g.children.length;
  scales(s.w, u, h, v, royal ? 1.61 : 1.23, royal ? 0 : 1.7, a);
  const names = ['spindle', 'beam', 'left pan', 'right pan'];
  for (const [i, node] of s.w.g.children.slice(first).entries()) {
    node.name = p.stop + ' · ' + names[i];
  }
  s.block(p, x, z, 12 * k, 4.4 * k, a, 11 * k);
  if (royal) {
    const local = frame(x, 0, z, a);
    s.model(p, '07 · lance and rule', rule(), ...local(0, 0, 3.199), a);
    const [tx, , tz] = local(0, 0, 3.178);
    s.block(p, tx, tz, 19.96, 0.68, a, 1.52);
    const ends = new Kit();
    for (const d of BOTH) {
      needle(ends, d * 9.19, 0, 0, 0.792, 10.43, SLATE);
      for (const height of [6.8, 9.32])
        rod(ends, [d * 7.51, height, 0], [d * 9.36, height - 2.4, 0], 0.171, ASH, 0.265);
      for (const f of BOTH) {
        lintel(ends, [d * 7.474, 11.227, f * 2.219], [0, 15.877, f * 2.219], 0.302, 0.411, SLATE);
        rod(ends, [d * 7.474, 11.082, f * 2.397], [0, 15.723, f * 2.397], 0.071, PALE);
      }
    }
    s.model(p, '07 · gable', ends, x, 0, z, a);
    for (const d of BOTH) s.block(p, x + 9.19 * d, z, 1.46, 1.56, a, 10.4);
  }
}

export function gauge(s, p) {
  balance(s, p, 0, 23, PI, true);
  for (const d of BOTH) {
    for (const sign of BOTH) {
      arcade(s, p, d * 22.01, 12.397 * sign, (-d * PI) / 2, 1, { chains: 1, flags: 2 });
      light(s, p, 15.48 * d, 0, 16.49 * sign, 1.152);
    }
    arcade(s, p, 12.726 * d, 23.507, PI, 1, { chains: 1, tops: 1 });
    arcade(s, p, 14.03 * d, -23.35, 0, 1, { flags: 1, tops: 1 });
  }
}
