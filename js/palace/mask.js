// 10 · The profiles on the crimson chair are the same cast as the
// gate pieces. The planes of the cheeks, ridges of the brow and lips are
// continuous across the centreline. Only the metalwork is laid on top.
import { Kit, sheet } from '../props.js';
import { cyl, tor, sph } from '../gfx.js';
import { BOTH, INK, LEAD, BONE, BRASS, GOLD, PALE, rod, rib, lancet } from './stone.js';
const { PI, exp, abs, max, sin, cos, sqrt } = Math;
// Jaw through skull. Height, half width, front plane and back plane.
const sections = [
  [-0.467, 0.016, 0.237, 0.204],
  [-0.452, 0.099, 0.292, 0.122],
  [-0.396, 0.181, 0.311, 0.003],
  [-0.312, 0.249, 0.319, -0.097],
  [-0.21, 0.284, 0.331, -0.226],
  [-0.095, 0.334, 0.338, -0.313],
  [0.018, 0.349, 0.331, -0.341],
  [0.142, 0.369, 0.338, -0.366],
  [0.276, 0.359, 0.309, -0.345],
  [0.371, 0.325, 0.262, -0.289],
  [0.443, 0.262, 0.198, -0.223],
  [0.501, 0.156, 0.103, -0.156],
  [0.528, 0.014, -0.015, -0.026],
];

function section(y) {
  let j = 1;
  while (j < sections.length - 1 && y > sections[j][0]) j++;
  const a = sections[j - 1],
    b = sections[j];
  const t = (y - a[0]) / (b[0] - a[0]);
  return a.map((x, k) => x + t * (b[k] - x));
}
const bell = (x, w) => exp(-((x / w) ** 2));
function planes(x, y, r) {
  const u = abs(x),
    [, w, a, b] = r;
  const cheek = sqrt(max(0, 1 - (x / w) ** 2));
  const cheekbone = 0.042 * bell(u - 0.192, 0.11) * bell(y + 0.058, 0.074);
  const brow = 0.056 * bell(u - 0.149, 0.126) * bell(y - 0.123 - 0.053 * u, 0.053);
  const lid = 0.046 * bell(u - 0.148, 0.101) * bell(y - 0.061 - 0.063 * u, 0.057);
  const nose =
    0.096 * bell(x, 0.048) * bell(y + 0.028, 0.174) +
    0.089 * bell(x, 0.059) * bell(y + 0.118, 0.051) +
    0.042 * bell(u - 0.061, 0.032) * bell(y + 0.128, 0.042);
  const philtrum = 0.013 * bell(u - 0.026, 0.014) * bell(y + 0.171, 0.043);
  const lips = bell(x, 0.106) * (0.039 * bell(y + 0.241, 0.023) + 0.035 * bell(y + 0.216 + 0.113 * u, 0.018));
  const chin = bell(x, 0.134) * 0.029 * bell(y + 0.365, 0.073);
  return (a + b) * 0.5 + cheek * ((a - b) * 0.5 + cheekbone + brow - lid + nose + philtrum + lips + chin);
}
const skin = (x, y, up = 0) => [x, y, planes(x, y, section(y)) + up];

export function mask(onyx = false) {
  const k = new Kit(),
    face = onyx ? [0x18161d, 0x484553] : BONE;
  k.add(
    sheet(48, 42, (u, v) => {
      const y = -0.467 + v * 0.995,
        r = section(y);
      const x = r[1] * sin((u - 0.5) * PI);
      return skin(x, y);
    }),
    face
  );
  k.add(
    sheet(14, 42, (u, v) => {
      const y = -0.467 + v * 0.995;
      const [, w, a, b] = section(y),
        q = (u - 0.5) * PI;
      return [-w * sin(q), y, 0.5 * (a + b - (a - b) * cos(q))];
    }),
    face
  );
  for (const [y, w, front, back] of [sections[0], sections.at(-1)]) {
    k.add(cyl(w, w, 0.002, 12), face, { p: [0, y, (front + back) / 2], s: [1, 1, ((front - back) * 0.5) / w] });
  }
  // The arched eye is outlined along the actual slope of the socket.
  for (const d of BOTH) {
    function eye(t, edge = 0, lift = 0.005) {
      const x = 0.051 + 0.21 * t;
      const v = 0.046 + 0.035 * t + 0.005 * sin(t * PI);
      return skin(x * d, v + sin(PI * t) * edge, lift);
    }
    k.add(
      sheet(14, 4, (u, v) => eye(0.004 + u * 0.992, (v - 0.44) * 0.056, 0.012)),
      INK,
      { two: true }
    );
    const stroke = (f, n = 14) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
    rib(
      k,
      stroke(t => eye(t, 0.031, 0.019)),
      0.0088,
      onyx ? GOLD : LEAD,
      0.012,
      5
    );
    rib(
      k,
      stroke(t => eye(t, -0.023, 0.016)),
      0.0057,
      BRASS,
      0.012,
      5
    );
    rib(
      k,
      stroke(t => skin(d * (0.027 + 0.27 * t), 0.124 + 0.024 * t + 0.04 * sin(t * PI), 0.011)),
      0.011,
      BRASS,
      0.017
    );
    rib(
      k,
      stroke(t => skin(d * (0.091 + 0.189 * t), 0.181 + 0.021 * sin(t * PI) + 0.009 * t, 0.006)),
      0.0049,
      GOLD,
      0.01,
      5
    );
    const lower = stroke(t => skin(d * (0.157 + 0.022 * sin(PI * t) - 0.018 * t), 0.039 - 0.232 * t, 0.006), 12);
    rib(k, lower, 0.006, GOLD, 0.011);
    k.add(sph(0.021, 9), GOLD, { p: lower.at(-1), s: [0.78, 1.526, 1] });
    k.add(sph(0.035, 12), LEAD, {
      p: skin(0.046 * d, -0.146, 0.004),
      r: [-0.183, d * 0.42, d * 0.261],
      s: [0.63, 0.196, 0.363],
    });
    const rim = stroke(t => skin(t * 0.105 * d, -0.223 + 0.006 * sin(2 * PI * t) + t * 0.004, 0.013), 10);
    rib(k, rim, 0.004, onyx ? BRASS : INK, 0.011, 5);
    // Filigree stands out over the temple, with one drop at the lobe.
    k.add(sph(0.092, 11), face, { p: [d * 0.317, 0.019, 0.021], s: [0.478, 1.37, 0.94] });
    k.add(cyl(0.118, 0.118, 0.033, 16), BRASS, { p: [d * 0.354, 0.061, 0.019], r: [0, 0, PI / 2] });
    k.add(tor(0.091, 0.014, 16), GOLD, { p: [d * 0.377, 0.061, 0.019], r: [0, PI / 2, 0] });
    k.add(sph(0.054, 10), onyx ? BONE : LEAD, { p: [d * 0.384, 0.061, 0.019] });
    k.add(tor(0.054, 0.012, 11), GOLD, { p: [d * 0.358, -0.096, 0.024], r: [0, 0.375 * d, 0] });
    lancet(k, d * 0.359, -0.267, 0.023, 0.028, 0.144, GOLD, 0.33);
    const leaf = stroke(t => skin(d * (0.021 + 0.299 * t), 0.314 - 0.094 * sin(PI * t) + 0.036 * t, 0.008), 12);
    rib(k, leaf, 0.014, BRASS, 0.019, 5);
    for (let i = 1; i <= 4; i++) {
      const x = i * 0.057 * d,
        y = 0.321 - 0.056 * sin(i * 0.48);
      rod(k, skin(x, y, 0.01), skin(x * 1.098, y + 0.082, 0.014), 0.013, GOLD, 0.002);
    }
    rod(k, [d * 0.351, 0.108, 0.031], [d * 0.274, 0.353, 0.039], 0.034, BRASS);
  }
  k.add(tor(0.044, 0.011, 13), GOLD, { p: skin(0, 0.327, 0.018), r: [-0.336, 0, 0] });
  k.add(sph(0.03, 11), onyx ? PALE : LEAD, { p: skin(0, 0.327, 0.019) });
  lancet(k, 0, 0.331, 0.25, 0.034, 0.128, GOLD);
  return k;
}
