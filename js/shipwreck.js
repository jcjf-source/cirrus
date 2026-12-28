// The fleet did not leave with the tide. Local +x is the beakhead,
// the deck is above the waterline and the last few ribs turn inwards.
import { box, cyl, tor, sph, lerp } from './gfx.js';
import { Kit, sheet } from './props.js';
import { hawser, spar, timber } from './rigging.js';

const { sin, cos, PI, abs, min, max } = Math;
const tar = [0x251f20, 0x52463e], oak = [0x513f33, 0x9c805e], pale = [0x998466, 0xd8bf99];
const brass = [0x725738, 0xc3a16a], copper = [0x244448, 0x678179], pitch = 0x2b2526;

function rig(K, R, base, height, span, remnant, far) {
  const point = (s, h, t) => [base + 0.055 * h + t * 0.34, 1.7 + h + t * 0.06 * s, t];
  const foot = point(1, 0, 0), top = point(1, height, 0);
  spar(K, foot, top, 0.21, oak, 0.096, 9);
  const lines = far ? [0] : [-1, 0, 1];
  for (const s of [-1, 1]) for (const j of lines) {
    const a = [base + j * 1.3, 2.1, s * 2.36], b = point(1, height * 0.83, 0);
    hawser(K, a, b, 0.08, j ? 0.036 : 0.047, pitch, 2);
    if (!far && !j) for (let i = 0.08; i < 0.81; i += 0.048) {
      const q = a.map((v, k) => lerp(v, b[k], i));
      q[1] -= 0.32 * i * (1 - i);
      const r = 1.34 * (1 - i);
      spar(K, [q[0] - r, q[1], q[2]], [q[0] + r, q[1], q[2]], 0.023, tar, 0.023, 3);
    }
  }
  const yard = (y, q, h, side) => {
    const a = point(side, y, -q), b = point(side, y, q);
    spar(K, a, b, 0.115, oak, 0.105, 8);
    for (const end of [a, b]) hawser(K, end, top, 0.18, 0.032);
    if (far) return;
    const n = 26;
    // Short frayed strips are all that remain of the lower corners.
    const torn = Array.from({ length: n + 1 }, (_, i) =>
      R(0.56, 1) * (remnant ? 0.13 + abs(i / n - 0.44) ** 2 * 2.2 : 0.72 + 0.28 * cos(i * 0.38)));
    K.add(sheet(n, 5, (u, v) => {
      const t = u * 2 - 1, z = t * q * (0.94 - v * 0.09);
      const p = point(side, y, z);
      p[0] += 0.09 + sin(v * 2.5) * (0.66 + 0.18 * cos(t * 19)) * (1 - t * t * 0.52);
      p[1] -= 0.08 + v * h * torn[Math.round(u * n)];
      return p;
    }), remnant ? [0x615849, 0x9f967b] : [0x66736c, 0xbbb59a], { two: true, tex: ['aged', 2], sway: u => 0.28 * (1 - u) });
  };
  yard(height * 0.61, span, height * 0.52, 1);
  if (height > 8) {
    const crow = point(1, height * 0.74, 0);
    K.add(cyl(0.81, 0.45, 0.48, 10), tar, { p: crow, tex: ['plank'] });
    K.add(cyl(0.84, 0.84, 0.074, 10), brass, { p: [crow[0], crow[1] + 0.23, 0] });
    yard(height * 0.87, span * 0.67, height * 0.28, -1);
  }
  if (!far) K.add(sheet(12, 2, (u, v) => [top[0] - 2.6 * u, top[1] - 0.85 * u - v * (1 - u) * 0.66, sin(u * 7) * 0.2]),
    [0x733a30, 0xb85e42], { two: true, sway: 0.54, tex: ['worn'] });
  return top;
}

// At low tide the keel itself is underfoot. The upper ends of the
// frames sit on the far side, clear of the walk to the wreck.
export function splitKeel(R) {
  const K = new Kit();
  timber(K, [-5.53, .026, 0], [4.78, .013, 0], .456, .421, tar);
  for (let j = 0; j < 10; j++) {
    const x = j * 1.099 - 5.149;
    const y = R(.73, 2.89) * (1 - .42 * (x / 5) ** 2);
    const a = [x, -.193, -.13], b = [x + .118, .196, 1.047], c = [x + .158, y * .51, 1.874];
    timber(K, a, b, .177, .231, oak);
    timber(K, b, c, .173, .238, oak);
    timber(K, c, [x + .21, y, 2.186], .164, .217, tar);
    if (R() < .74) timber(K, a, [x - .294, .051, -R(.7, 2.1)], .212, .192, tar);
    K.add(box(.194, .127, .644), copper, { p: [x, .209, 0] });
    K.add(cyl(.046, .072, .141, 6), brass, { p: [x, .238, 0] });
  }
  for (let j = 0; j < 3; j++) {
    timber(K, [-5.41, .546 + j * .243, 1.777 + j * .098],
      [1.394 - R(2.37), .212 + j * .217, 1.796 + .101 * j], .256, .164, j === 2 ? copper : tar);
  }
  return K;
}

export function brokenRig(R) {
  const K = new Kit();
  rig(K, R, 0, 9.63, 4.772, true, false);
  spar(K, [0, -.53, 0], [0, 1.892, 0], .412, tar, .234);
  for (const s of [-1, 1]) {
    timber(K, [s * .82, -.108, 0], [.074, 1.276, 0], .323, .31, tar);
    timber(K, [-1.812, .122, s * 2.247], [1.634, .248, s * 2.554], .321, .346, oak);
    for (let j = -1; j <= 1; j++)
      timber(K, [j * 1.332, -.348, s * 2.184], [j * 1.328, 2.255, s * 2.359], .264, .252, tar);
    timber(K, [-1.557, 2.074, s * 2.355], [1.58, 2.115, s * 2.371], .182, .218, oak);
  }
  for (let i = 0; i < 9; i++) {
    const z = (i - 4) * .47;
    timber(K, [-R(1.54, 3.68), -.023, z], [R(1.51, 3.121), .081, z], .123, .426, R.pick([tar, oak, oak]));
  }
  return K;
}

export function helm() {
  const K = new Kit();
  for (const [r, t, c] of [[1.34, .147, oak], [1.464, .065, brass], [1.226, .042, brass], [.347, .172, tar]])
    K.add(tor(r, t, 24), c);
  for (let j = 0; j < 10; j++) {
    const a = j * PI / 5;
    spar(K, [.186 * cos(a), .186 * sin(a), 0], [1.813 * cos(a), 1.813 * sin(a), 0], .097, tar, .081);
    K.add(sph(.119, 7), oak, { p: [1.846 * cos(a), 1.846 * sin(a), 0] });
    K.add(cyl(.048, .062, .071, 6), brass, { p: [1.33 * cos(a), 1.33 * sin(a), .13], r: [PI / 2, 0, 0] });
  }
  K.add(cyl(.294, .291, .632, 10), brass, { r: [PI / 2, 0, 0] });
  return K;
}

// Deliberately expose the frames at different depths. A complete hull,
// one open to the sea and the bare skeleton share the same lines plan.
export function wreck(R, state, far = false) {
  const K = new Kit();
  const frame = state === 'ribs', broken = state === 'hulk', across = state === 'crossing';
  const point = (t, v, s, bevel = 0) => {
    const aft = max(0, -t), fore = max(0, t);
    const beam = 3.16 * (1 - fore ** 2.55 * 0.992 - 0.28 * aft * aft);
    const bilge = 0.15 + 0.85 * sin(v * 1.88);
    const crown = 2.69 + (across && abs(t) < .35 ? 0 : 1.65 * fore ** 3 + 1.38 * aft ** 3);
    return [t * (8.88 + 1.23 * v) + fore ** 4 * 0.67, -1.42 + crown * v, s * (beam * bilge + bevel)];
  };
  const end = frame ? 0.04 : broken ? 0.35 : 1;
  for (const s of [-1, 1]) {
    // Individual strakes curl around the bow. Stagger the broken lengths.
    const planks = far ? 4 : 11;
    for (let i = 0; i < planks; i++) {
      const lo = i / planks, hi = (i + 0.978) / planks;
      if (frame && i > planks * 0.35) break;
      const tip = end === 1 ? 1 : end + R(-0.32, 0.25) - 0.33 * lo;
      const wood = i === planks - 2 ? copper : R.pick([tar, oak, [0x3b312a, 0x796448], [0x4a4137, 0x877050]]);
      K.add(sheet(far ? 9 : 19, 1, (u, v) => point(lerp(-1, tip, s > 0 ? u : 1 - u), lerp(lo, hi, v), s)), wood,
        { two: broken || frame, tex: ['plank', 4] });
    }
    for (let i = 0; i <= (far ? 8 : 17); i++) {
      const t = lerp(-0.97, 0.948, i / (far ? 8 : 17));
      if (far && !frame) continue;
      const h = frame || (broken && t > 0) ? R(0.79, 1.66) : across && abs(t) < .36 ? .83 : 1.04;
      for (let j = 0; j < 5; j++) {
        const a = point(t, j * h / 5, s, 0.057), b = point(t, (j + 1) * h / 5, s, 0.057);
        timber(K, a, b, 0.234, 0.26, frame ? [0x383232, 0x938067] : tar);
      }
    }
    if (frame) continue;
    for (const [v, r, c] of [[0.59, 0.104, tar], [0.8, 0.066, brass], [1, 0.147, oak], [1.27, 0.078, brass]]) {
      const n = far ? 9 : 19;
      let a;
      for (let i = 0; i <= n; i++) {
        const t = lerp(-1, min(1, end - (broken ? 0.39 : 0)), i / n);
        const b = point(t, v, s, 0.07);
        if (a && !(across && abs(t - 1 / n) < .4 && v >= 1)) spar(K, a, b, r, c, r, 5);
        if (v > 1 && !far && !(across && abs(t) < .4)) timber(K, point(t, 0.99, s), b, 0.112, 0.1, tar);
        a = b;
      }
    }
    if (!far) for (let t = -0.59; t < (broken ? -0.1 : 0.62); t += 0.17) {
      const a = point(t, 0.704, s, 0.072);
      K.add(box(0.53, 0.43, 0.13), 0x1c191a, { p: a, r: [0, s * t * abs(t) * 0.6, 0] });
      K.add(box(0.62, 0.08, 0.19), brass, { p: [a[0], a[1] + 0.21, a[2]] });
    }
  }
  if (frame) {
    timber(K, [-9, .12, 0], [10, .12, 0], 0.5, 0.5, tar);
    for (const s of [-1, 1]) {
      let p = point(-.88, .78, s);
      for (let i = 1; i <= 14; i++) {
        const q = point(-.88 + i * .121, .78, s);
        if (i < 5 || (i > 9 && s < 0)) timber(K, p, q, .28, .25, oak);
        p = q;
      }
    }
    spar(K, [-4, -0.38, -2.5], [2, 0.42, 2.5], 0.16);
    return K;
  }
  K.add(sheet(17, 4, (u, v) => {
    const t = lerp(-1, broken ? 0.02 : 1, u), p = point(t, 0.969, 1);
    return [p[0], p[1], p[2] * (1 - 2 * v)];
  }), pale, { tex: ['plank', 4] });
  // Stern galleries, the cabin lights, a half-surviving brass cornice.
  K.add(box(4.04, 2.4, 4.55), tar, { p: [-8.06, 2.34, 0], tex: ['plank', 2] });
  for (const y of [1.69, 2.25, 3.38, 3.55])
    K.add(box(4.44, 0.134, 4.98), y === 3.38 ? brass : oak, { p: [-8.17, y, 0], tex: ['plank'] });
  if (!far) {
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const x = -9.59 + i * 0.76, z = s * 2.31;
      K.add(box(0.58, 0.89, 0.13), brass, { p: [x, 2.83, z] });
      K.add(box(0.42, 0.75, 0.15), i % 3 ? 0x232225 : 0x83684a, { p: [x, 2.83, z * 1.004] });
      K.add(box(0.054, 0.82, 0.18), oak, { p: [x, 2.83, z * 1.007] });
    }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 7; i++) K.add(box(0.098, 0.65, 0.09), tar, { p: [-10.18 + i * 0.66, 3.86, s * 2.25] });
      K.add(box(4.25, 0.11, 0.18), brass, { p: [-8.2, 4.14, s * 2.25] });
      for (let i = 0; i < 8; i++) K.add(box(0.35, 0.135, 0.84), oak, { p: [-6.13 + i * 0.32, 3.52 - i * 0.26, s * 1.59] });
    }
    K.add(tor(0.62, 0.084, 16), brass, { p: [-10.18, 2.84, 0], r: [0, PI / 2, 0] });
  }
  if (across) {
    const top = rig(K, R, -5.5, 8.78, 3.67, true, false);
    const prow = [13.26, 4.81, 0];
    spar(K, [7.14, 1.34, 0], prow, 0.215, oak, .11);
    spar(K, [5.08, 1.42, 0], [5.81, 5.11, -.82], .22, tar, .16);
    hawser(K, top, prow, 2.19, .048);
    hawser(K, top, [-10.28, 4, 0], .72);
    for (const s of [-1, 1]) {
      K.add(box(.19, .078, 5.86), brass, { p: [s * 2.88, 1.27, 0] });
      for (let i = 0; i < 3; i++) K.add(box(1.18, .86, 1.13), oak, { p: [s * (3.73 + i * .25), 1.68, 1.43 - i * 1.33], tex: ['plank'] });
    }
    K.add(box(3.17, .042, 2.38), pitch, { p: [0, 1.242, 0] });
    for (let i = -6; i <= 6; i++) K.add(box(.135, .074, 2.45), oak, { p: [i * .26, 1.28, 0] });
    for (let i = -4; i <= 4; i++) K.add(box(3.32, .062, .129), i % 4 ? oak : brass, { p: [0, 1.3, i * .29] });
  } else if (broken) {
    spar(K, [-3, 1.42, 0], [4.9, 2.89, 3.16], 0.27, oak, 0.15);
    spar(K, [-1, 1.27, 0.4], [-0.78, 3.4, 0.33], 0.26, tar, 0.2);
    hawser(K, [-7, 3.9, 2.4], [-0.72, 2.11, 3.19], 1.51, 0.059);
  } else {
    const mast = rig(K, R, -1.41, 12, 4.61, false, far);
    const fore = rig(K, R, 4.49, 8.8, 3.41, true, far);
    const aft = rig(K, R, -7.48, 7.15, 2.85, true, far);
    const prow = [14.26, 5.18, 0];
    spar(K, [7.14, 1.34, 0], prow, 0.22, tar, 0.113);
    for (const [a, b] of [[mast, aft], [mast, fore], [fore, prow], [mast, prow], [aft, [-10.28, 4, 0]]])
      hawser(K, a, b, 0.6, 0.045);
    for (const s of [-1, 1]) hawser(K, [7.35, 1.6, s * 1.3], prow, 0.75, 0.042);
    K.add(sph(0.29, 7), brass, { p: prow });
  }
  return K;
}
