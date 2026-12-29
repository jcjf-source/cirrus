// The two house colours are lashed to the staffs along the sloping head
// of the cloth. Only the free edge catches the wind. Each standard has
// its own rents, folds and embroidered sunburst.
import { TAU, tor } from '../gfx.js';
import { sheet } from '../props.js';
import { BOTH, BRASS, GOLD, PALE, rod } from './stone.js';

const { PI, abs, sin, cos, floor, ceil, hypot, min } = Math;

export function pennon(k, d, z, far) {
  const nx = far ? 10 : 34,
    ny = far ? 4 : 17;
  const head = u => 10.002 + 2.206 * u;
  const side = u => (head(u) - 1.426) * (6.11 / 11.719) - 1.952;
  // A piecewise cut makes the sharp tips survive at distance.
  const cut = u =>
    1.712 * (1 - abs(u * 2 - 1)) ** 1.35 +
    0.481 * abs(sin(u * 5 * PI)) +
    0.718 * abs(sin(u * 9 * PI + d * 0.49)) ** 9 +
    0.239 * sin(97 * u) +
    0.104 * d * cos(43 * u);
  const pt = (u, v) => {
    const t = 1 - v;
    const fold = (0.184 + t * 0.105) * sin(18 * u + 4 * v + d) + 0.061 * cos(37 * u + 6 * t);
    return [
      d * (side(u) + 0.031 + 0.172 * sin(PI * t) + t * (-1.03 + 1.926 * u) + 0.083 * t * cos(14 * v + d)),
      head(u) - t * (5.757 + 1.09 * u) + t ** 5 * cut(u),
      z + 0.167 + 0.262 * sin(t * PI) + (0.364 + t * 0.84) * fold + t * 0.226 * d,
    ];
  };
  const g = sheet(nx, ny, pt);
  const p = g.attributes.position,
    uv = g.attributes.uv;
  const sway = v => (1 - v) ** 1.64 * 0.722;
  const start = k.n;
  k.add(g, [0x391824, 0x832836], { two: true, tex: ['worn'] });
  for (let i = start; i < k.n; i++) k.sw[i] = sway(uv.getY((i - start) % uv.count));
  if (far) return;
  // Interpolate on the actual triangles, including the shared diagonal.
  // Otherwise the thread dives below the folds where it crosses a pleat.
  function stitch(u, v) {
    const i = min(floor(u * nx), nx - 1),
      j = min(floor(v * ny), ny - 1);
    const a = u * nx - i,
      b = v * ny - j;
    const lo = i + (ny - j) * (nx + 1),
      hi = lo - nx - 1;
    const blend = read =>
      read(lo) * (1 - Math.max(a, b)) + read(hi + 1) * min(a, b) + (a > b ? read(lo + 1) : read(hi)) * abs(a - b);
    return [blend(n => p.getX(n)), blend(n => p.getY(n)), blend(n => p.getZ(n)) + 0.024, blend(n => sway(uv.getY(n)))];
  }
  function thread(a, b, r, col) {
    const x = b[0] - a[0],
      y = b[1] - a[1];
    const l = hypot(x * 2.41, y * 6.72);
    const weights = [];
    const s = sheet(1, ceil(l * 13), (u, v) => {
      const f = ((u - 0.5) * r) / l;
      const sample = stitch(a[0] + v * x - f * y * 2.784, a[1] + v * y + f * x * 0.359);
      weights.push(sample[3]);
      return sample;
    });
    const base = k.n;
    k.add(s, col, { two: true });
    for (let j = base; j < k.n; j++) k.sw[j] = weights[(j - base) % weights.length];
  }
  for (const q of BOTH) {
    for (const t of [0.419, 0.463]) {
      const x = 0.5 + q * t;
      thread([x, 0.097], [x, 0.962], t > 0.45 ? 0.042 : 0.019, t > 0.45 ? GOLD : BRASS);
    }
    const v = 0.939 + q * 0.019;
    thread([0.046, v], [0.954, v], 0.051, GOLD);
  }
  // The sun disk is echoed by the pierced bronze heads of the poles.
  const spot = (a, r) => [0.5 + r * sin(a), 0.56 + r * (cos(a) * 0.405 - sin(a) * 0.287)];
  for (let j = 0; j < 16; j++) {
    const a = (TAU * j) / 16;
    thread(spot(a, 0.193), spot(a + TAU / 16, 0.193), 0.067, PALE);
    thread(spot(a, 0.227), spot(a, j % 2 ? 0.301 : 0.395), j % 2 ? 0.041 : 0.065, GOLD);
  }
  thread([0.5, 0.494], [0.5, 0.626], 0.119, GOLD);
  for (let j = 0; j <= 5; j++) {
    const u = 0.014 + (0.972 * j) / 5,
      h = head(u),
      x = d * side(u);
    k.add(tor(0.19, 0.037, 10), j % 5 ? BRASS : GOLD, { p: [x, h, z], r: [PI * 0.5, 0, -d * 0.481] });
    rod(k, [x, h, z + 0.18], pt(u, 0.952), 0.041, BRASS, 0.031);
  }
}
