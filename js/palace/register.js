// The watch keeps the roll of eight in two columns of four. The place
// rubbed out of the second leaf is the one vacant socket at the seal.
import { cyl, sph, tor, rng } from '../gfx.js';
import { Kit, place, sheet, lathe } from '../props.js';
import {
  BOTH,
  PALE,
  ASH,
  BONE,
  BRASS,
  GOLD,
  LEAD,
  INK,
  SLATE,
  WOOD,
  BLOOD,
  stone,
  bevel,
  rod,
  needle,
  lancet,
  arch,
  foil,
  line,
  lozenge,
} from './stone.js';

const { PI, cos, sin, sqrt } = Math;
// Keep the warm leaves below the brass saturation threshold. Otherwise
// the near sun can wipe a whole column of the roll out in reflection.
const PARCHMENT = [0x998973, 0xd8c6ac],
  SEAL = [0x590514, 0xbc162a];

function record() {
  const k = new Kit();
  bevel(k, 0, 0, 0, 2.106, 0.09, 1.484, 0.097, WOOD, 0.028);
  const R = rng(117);
  for (const d of BOTH) {
    bevel(k, d * 0.506, 0.077, 0, 0.99, 0.114, 1.38, 0.052, PARCHMENT, 0.022);
    // Ease each leaf into the gutter and leave a little curl in the corner.
    function page(u, v, dy = 0) {
      return [
        d * (0.013 + u * 0.98),
        0.192 + 0.099 * sin(sqrt(u) * PI) + u ** 5 * (0.014 + 0.011 * sin(v * 6)) + dy,
        (v - 0.5) * 1.384,
      ];
    }
    k.add(
      sheet(18, 9, (u, v) => page(u, v)),
      PARCHMENT,
      { tex: ['worn'], two: true }
    );
    function pen(u, v, x, y, width, col, offset = 0.006) {
      const n = Math.max(1, Math.ceil(Math.abs(u - x) * 12));
      const len = Math.hypot(x - u, y - v);
      k.add(
        sheet(n, 1, (h, o) => {
          const c = ((o - 0.5) * width) / len;
          return page(u + h * (x - u) - (y - v) * c, v + h * (y - v) + ((x - u) * c) / 1.38, offset);
        }),
        col,
        { two: true }
      );
    }
    for (const a of [0.032, 0.057, 0.942, 0.969]) {
      pen(0.073, a, 0.924, a, 0.011, a > 0.95 || a < 0.044 ? BRASS : BLOOD);
      pen(a, 0.031, a, 0.97, 0.008, BRASS);
    }
    for (let j = 0; j < 4; j++) {
      const v = 0.174 + j * 0.217;
      // The hairlines and the seals share the curve of the page.
      if (d === 1 && j === 1) {
        for (let i = 0; i < 8; i++) {
          const y = v + R(-0.07, 0.06);
          pen(0.127 + R(0, 0.052), y, 0.39 + R(0, 0.14), y - 0.026, R(0.008, 0.024), [0xb58a5c, 0xd5a36e], 0.009);
        }
        // A scraped crease remains where the gilded shield used to be.
        const cut = [
          [0.143, -0.078],
          [0.158, 0.017],
          [0.241, 0.087],
          [0.313, 0.026],
          [0.337, -0.071],
        ];
        for (let i = 1; i < cut.length; i++) {
          const [x, a] = cut[i - 1],
            [y, b] = cut[i];
          pen(x, v + a, y, v + b, 0.009, 0x775540, 0.011);
        }
        pen(0.138, v - 0.079, 0.823, v + 0.038, 0.024, BLOOD, 0.015);
        continue;
      }
      const shield = (u, y, r, dy) =>
        page(0.241 + (u - 0.5) * r * (1 - y * y * 0.777), v + (r * (y - 0.528)) / 1.117, dy);
      for (const [width, dy, col] of [
        [0.218, 0.009, BRASS],
        [0.183, 0.015, d > 0 === (j % 2 !== 0) ? BLOOD : LEAD],
      ])
        k.add(
          sheet(6, 5, (u, y) => shield(u, y, width, dy)),
          col,
          { two: true }
        );
      pen(0.24, v - 0.06, 0.24, v + 0.052, 0.023, GOLD, 0.02);
      pen(0.181, v - 0.021, 0.3, v - 0.021, 0.018, GOLD, 0.022);
      for (let row = 0; row < 4; row++) {
        const z = v - 0.058 + row * 0.036;
        let x = 0.415;
        const end = row === 3 ? R(0.61, 0.814) : 0.884;
        while (x < end - 0.026) {
          const span = Math.min(R(0.031, 0.119), end - x);
          const colour = row === 0 ? BLOOD : WOOD;
          pen(x, z, x + span, z - 0.005, R(0.005, 0.012), colour, 0.012);
          for (let u = x + 0.005; u < x + span; u += 0.021)
            pen(u - 0.004, z + 0.004, u + 0.006, z - R(0.007, 0.022), R(0.004, 0.011), colour, 0.013);
          x += span + R(0.016, 0.034);
        }
      }
    }
    for (let i = 0; i < 3; i++) stone(k, d * 0.536, 0.097 + i * 0.031, 0.694, 0.905, 0.006, 0.009, BRASS);
    for (const f of BOTH) stone(k, d * 0.96, 0.088, f * 0.649, 0.166, 0.065, 0.16, GOLD);
  }
  // Narrow silk place marker, folded over the bottom of the binding.
  k.add(
    sheet(2, 9, (u, v) => [(u - 0.5) * 0.073 + 0.036 * sin(4 * v), 0.237 - 0.172 * v ** 7, 0.244 + v * 0.611]),
    SEAL,
    { two: true }
  );
  return k;
}

function ink() {
  const k = new Kit();
  k.add(
    lathe(
      [
        [0.139, 0],
        [0.163, 0.039],
        [0.156, 0.176],
        [0.071, 0.215],
        [0.093, 0.276],
        [0.065, 0.273],
        [0.053, 0.226],
      ],
      14
    ),
    LEAD
  );
  k.add(cyl(0.126, 0.124, 0.016, 12), BRASS, { p: [0, 0.188, 0] });
  k.add(cyl(0.069, 0.07, 0.013, 12), INK, { p: [0, 0.226, 0] });
  for (const y of [0.039, 0.113, 0.269])
    k.add(tor(y > 0.222 ? 0.085 : 0.157, 0.012, 14), GOLD, { p: [0, y, 0], r: [PI / 2, 0, 0] });
  function feather(t, width) {
    return [
      0.552 * t - 0.101 * sin(PI * t) + width,
      0.237 + 0.927 * t - 0.32 * width,
      -0.091 * t + 0.076 * sin(1.634 * PI * t) + 0.212 * width,
    ];
  }
  for (const d of BOTH)
    for (let i = 0; i < 9; i++) {
      const a = 0.23 + 0.0854 * i;
      const bare = i === 4 || i === 6 ? 0.012 : 0.004;
      k.add(
        sheet(4, 3, (u, v) => {
          const t = a + v * 0.0854;
          const w = sin((PI * (t - 0.23)) / 0.77) ** 0.64 * (d > 0 ? 0.156 : -0.116);
          return feather(t + (0.065 - v * bare) * u, u * w);
        }),
        d < 0 ? PALE : BONE,
        { two: true, tex: ['worn'] }
      );
    }
  for (let i = 0; i < 12; i++)
    rod(k, feather(i / 12, 0), feather((i + 1) / 12, 0), 0.019 - i * 0.001, BRASS, 0.018 - i * 0.001);
  return k;
}

function charter(k, x, z, yaw = 0) {
  const paper = new Kit();
  rod(paper, [-0.523, 0.143, 0], [0.524, 0.143, 0], 0.131, PARCHMENT, 0.134, 16);
  for (const d of BOTH) {
    paper.add(cyl(0.133, 0.13, 0.023, 16), PALE, { p: [d * 0.526, 0.143, 0], r: [0, 0, PI / 2] });
    for (let i = 0; i < 33; i++) {
      const pt = j => [
        d * 0.539,
        0.143 + (0.126 - 0.00253 * j) * cos(0.599 * j),
        (0.126 - 0.00253 * j) * sin(0.599 * j),
      ];
      rod(paper, pt(i), pt(i + 1), 0.009, BONE, 0.009, 4);
    }
  }
  paper.add(cyl(0.144, 0.144, 0.19, 18), BLOOD, { p: [0, 0.143, 0], r: [0, 0, PI / 2] });
  for (const t of [-0.079, 0.079]) paper.add(tor(0.144, 0.009, 19), GOLD, { p: [t, 0.143, 0], r: [0, PI / 2, 0] });
  const stamp = new Kit();
  stamp.add(cyl(0.122, 0.122, 0.049, 14), SEAL, { r: [PI / 2, 0, 0] });
  foil(stamp, 0, 0, 0.027, 0.082, GOLD, 4, 0.008);
  paper.put(stamp, place(0, 0.283, 0.056, 0, 1, -1.209));
  k.put(paper, place(x, 0, z, yaw));
}

function desk(ledger = false) {
  const k = new Kit();
  if (ledger) {
    const cradle = new Kit();
    stone(cradle, 0, -0.031, 0, 2.192, 0.079, 1.604, WOOD, 0, 'plank');
    stone(cradle, 0, 0.019, 0.79, 2.248, 0.141, 0.073, BRASS);
    cradle.put(record(), place(0, 0, 0));
    k.put(cradle, place(-0.138, 0.233, 0.047, 0, 1, 0.22));
    for (const d of BOTH) rod(k, [d * 0.914, 0, -0.52], [d * 0.914, 0.305, -0.52], 0.067, BRASS);
    k.put(ink(), place(1.275, 0, 0.336, -0.33));
    charter(k, 1.361, -0.411, 1.343);
    charter(k, -1.489, -0.031, 1.777);
  } else {
    for (let i = 0; i < 3; i++) {
      const book = new Kit(),
        a = i === 0 ? 0.063 : -0.137 * i;
      for (const y of [0, 0.227]) bevel(book, 0, y, 0, 1.191, 0.056, 1.423, 0.079, i === 2 ? BLOOD : WOOD, 0.017);
      bevel(book, 0.016, 0.05, 0, 1.11, 0.177, 1.348, 0.053, PARCHMENT, 0.018);
      stone(book, -0.541, 0.143, 0, 0.121, 0.238, 1.392, WOOD, 0, 'aged');
      for (const d of BOTH) stone(book, d * 0.325, 0.16, 0, 0.101, 0.292, 1.437, BRASS);
      for (const d of BOTH)
        for (const f of BOTH) {
          stone(book, d * 0.504, 0.281, f * 0.619, 0.133, 0.027, 0.114, GOLD);
          book.add(sph(0.03, 7), BRASS, { p: [d * 0.5, 0.302, f * 0.613] });
        }
      book.add(tor(0.209, 0.017, 18), GOLD, { p: [0, 0.285, 0], r: [PI / 2, 0, 0] });
      const crest = new Kit();
      foil(crest, 0, 0, 0, 0.14, BRASS, 5, 0.012);
      book.put(crest, place(0, 0.286, 0, 0, 1, -PI / 2));
      k.put(book, place(0.446, i * 0.298 + 0.011, 0, a));
    }
    charter(k, -0.961, 0.384, 0.154);
    charter(k, -1.027, -0.122, 2.872);
    k.put(ink(), place(-1.342, 0, -0.621, 3.238));
  }
  return k;
}
function counter(simple = false) {
  const k = new Kit();
  bevel(k, 0, 0, 0, 4.513, 0.171, 2.256, 0.224, SLATE);
  bevel(k, 0, 0.163, 0, 4.192, 0.922, 1.817, 0.138, WOOD);
  bevel(k, 0, 1.07, 0, 4.497, 0.168, 2.082, 0.152, ASH);
  if (simple) return k;
  for (const side of BOTH) {
    stone(k, 0, 1.03, side * 0.934, 4.32, 0.053, 0.075, BRASS);
    for (let j = -4; j <= 4; j++) {
      const x = j * 0.444;
      arch(k, x, 0.643, side * 0.927, 0.211, 0.322, 0.036, BRASS, 0.041, 5);
      stone(k, x, 0.448, side * 0.926, 0.12, 0.473, 0.091, LEAD);
      lancet(k, x, 0.428, side * 0.971, 0.073, 0.335, PALE);
    }
  }
  return k;
}
function tapers(s, p, z) {
  const k = new Kit(),
    flames = new Kit();
  for (const d of BOTH) {
    bevel(k, d * 1.893, 1.232, -0.16, 0.415, 0.07, 0.437, 0.082, BRASS);
    for (let j = 0; j < 3; j++) {
      const x = d * (1.913 + 0.169 * cos(2 * j)),
        z = -0.187 + 0.172 * sin(2 * j);
      const h = 0.343 + 0.091 * j;
      k.add(cyl(0.069, 0.071, h, 9), BONE, { p: [x, 1.291 + h / 2, z] });
      k.add(cyl(0.108, 0.093, 0.085, 8), GOLD, { p: [x, 1.327, z] });
      k.add(cyl(0.016, 0.018, 0.077, 5), INK, { p: [x, 1.313 + h, z] });
      if (j !== 1 || d > 0) {
        lancet(flames, x, 1.323 + h, z, 0.045, 0.178, 0xffcb79, 0.731, 7);
        for (let i = 0; i < 3; i++) {
          k.add(sph(0.032, 6), BONE, {
            p: [x + 0.061 * cos(i * 2), 1.261 + h, z + 0.061 * sin(i * 2)],
            s: [0.46, 1.54 - 0.247 * i, 0.46],
          });
        }
      }
    }
  }
  s.model(p, 'Candle trays', k, 0, 0, z);
  s.model(p, 'Watch tapers', flames, 0, 0, z, 0, false, s.w.glow);
}

function pew() {
  const k = new Kit();
  bevel(k, 0, 0, 0, 6.348, 0.222, 1.613, 0.167, SLATE);
  bevel(k, 0, 0.196, 0, 5.934, 0.439, 1.297, 0.131, ASH);
  bevel(k, 0, 0.602, 0.039, 6.16, 0.18, 1.417, 0.077, PALE);
  for (const d of BOTH) {
    stone(k, d * 3.063, 0.679, -0.291, 0.414, 1.221, 1.026, LEAD);
    needle(k, d * 3.063, 1.252, -0.321, 0.244, 0.853, BRASS);
  }
  for (let j = -2; j <= 2; j++) stone(k, j * 1.144, 0.791, -0.165, 1.129, 0.044, 0.974, WOOD, 0, 'plank');
  return k;
}
function finials() {
  const k = new Kit();
  k.add(cyl(0.273, 0.475, 2.083, 8), SLATE, { p: [0, 1.173, 0], tex: ['ashlar'] });
  bevel(k, 0, 0, 0, 1.323, 0.297, 1.331, 0.147, LEAD);
  bevel(k, 0, 0.266, 0, 1.125, 0.183, 1.147, 0.092, PALE);
  for (let i = 0; i < 3; i++) {
    const y = 1.84 + 0.13 * i;
    k.add(cyl(0.406 + 0.067 * i, 0.281 + 0.09 * i, 0.165, 8), i === 2 ? BRASS : ASH, { p: [0, y, 0] });
  }
  k.add(sph(0.277, 12), GOLD, { p: [0, 2.363, 0] });
  needle(k, 0, 2.498, 0, 0.147, 0.628, BRASS);
  return k;
}
export function watch(s, p) {
  const west = p.role === 'west';
  const z = -5.493;
  tapers(s, p, z);
  s.repeat('Watch · writing desk', counter, place(p.x, p.y, p.z + z), {
    cut: 0.081,
    far: () => counter(true),
    reach: 152,
  });
  s.repeat('Watch · reading bench', pew, place(p.x, p.y, p.z + 6.271, PI), { cut: 0.104, reach: 167 });
  s.model(p, west ? 'The roll of eight' : 'The sealed warrants', desk(west), 0, 1.238, z, 0, true, s.sheen);
  s.block(p, 0, z, 4.493, 2.222, 0, 1.754);
  s.block(p, 0, 6.271, 6.425, 1.521, 0, 1.13);
  const k = new Kit();
  for (const d of BOTH) {
    for (const f of BOTH) {
      const x = d * 4.74,
        v = f * 6.035;
      s.repeat('Watch · finial', finials, place(p.x + x, p.y, p.z + v), { cut: 0.128, reach: 156 });
      s.block(p, x, v, 1.327, 1.323, 0, 2.771);
    }
    for (let j = 0; j < 2; j++) {
      const v = d * (3.283 + 0.152 * j);
      line(k, -6.188, v, 6.188, v, 0.017, j ? 0.061 : 0.125, j ? BRASS : LEAD);
    }
    for (let i = -4; i <= 4; i++) lozenge(k, i * 1.218, d * 3.38, 0.025, 0.25, 0.387, 0, PALE);
  }
  s.model(p, 'Watch border', k, 0, 0, 0, 0, false);
}
