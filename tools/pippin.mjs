// Pippin, the Last Seed, after concept-art/bosses/roster/02_painted_orchards/06_pippin_the_last_seed.jpg: a mended egg of porcelain with a laughing
// face, small arms that wave and pray, a sun of iron and blossom behind him, and legs of root. His husk is hollow and in three, and what sits in it
// is the seed: the same face, smaller. Run tools/orchard.py pippin first.
import fs from 'fs';
import { sculpted, studio, fro, capsule, ball, thorn, line, step, mix, clamp, max, min, abs, hypot, sin, cos, atan2, PI, Raw } from './orchard.mjs';
import { ARMS } from '../js/orchardrig.js';

const S = studio('pippin'),
  { rig, K, form, along, part, at, sheet, bloom, leaf } = S,
  B = rig.BONES, W = { whole: true };
let seed = 11;
const rnd = (a = 0, b = 1) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647);

/* ---------- what the painting says of its own depth: gold lies in the cracks ---------- */
const { size, front: FR } = rig.maps, PIC = fs.readFileSync(new URL('./pippin.rgb', import.meta.url));
const deep = new Float32Array(FR[2] * FR[3]);
for (let y = 0; y < FR[3]; y++) for (let x = 0; x < FR[2]; x++) {
  const i = ((y + FR[1]) * size + x + FR[0]) * 3, r = PIC[i], g = PIC[i + 1], b = PIC[i + 2], l = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
  deep[y * FR[2] + x] = max(step(0.5, 0.72, (r - b) / max(r, 1)) * step(0.16, 0.3, l), 0.45 * step(0.2, 0.1, l));
}
const sunk = (x, y) => {
  const u = clamp(x + rig.mid - FR[4], 0, FR[2] - 2), v = clamp(y - FR[5], 0, FR[3] - 2), i = u | 0, j = v | 0, f = u - i, g = v - j, q = j * FR[2] + i;
  return (deep[q] * (1 - f) + deep[q + 1] * f) * (1 - g) + (deep[q + FR[2]] * (1 - f) + deep[q + FR[2] + 1] * f) * g;
};

/* ---------- the egg ---------- */
const MID = 925, TALL = 545, WIDE = 470;
const egg = (x, y, z) => {
  const t = (y - MID) / TALL, w = WIDE * (1 + 0.2 * clamp(t, -1.2, 1.2)), k = hypot(x / w, z / (w * 0.95), t), g = hypot(x / w / w, z / w / w, t / TALL);
  return (k * (k - 1)) / max(g, 1e-6) * 0.92;
};
// how far forward its skin is there
const skinZ = (x, y) => { const t = (y - MID) / TALL, w = WIDE * (1 + 0.2 * t); return w * 0.95 * Math.sqrt(max(0, 1 - t * t - (x / w) ** 2)); };
const CELLS = Array.from({ length: 74 }, (_, i) => { const t = 1 - (2 * (i + 0.5)) / 74, a = i * 2.39996 + rnd(-0.25, 0.25), r = Math.sqrt(1 - t * t), w = WIDE * (1 - 0.2 * t); return [w * r * sin(a), MID - TALL * t + rnd(-22, 22), w * 0.95 * r * cos(a)]; });
const crazed = (x, y, z) => {
  x += 9 * sin(y * 0.05 + z * 0.03); y += 9 * sin(x * 0.045 + 1); z += 9 * sin(y * 0.04 + x * 0.03);
  let a = 1e9, b = 1e9;
  for (const c of CELLS) { const d = hypot(x - c[0], y - c[1], z - c[2]); if (d < a) ((b = a), (a = d)); else if (d < b) b = d; }
  return b - a;
};
// where it parts: down the gold crack that runs through his eye, round behind, and round the bowl
const crackX = (y) => line([[340, 60], [390, 88], [454, 159], [500, 190], [540, 209], [580, 222], [617, 242], [660, 279], [750, 274], [800, 282], [860, 262], [960, 205], [1060, 178], [1200, 196], [1300, 196]], y),
  behind = (x, y) => -90 + 20 * sin(y * 0.03 + 1) + 14 * sin(x * 0.05 + y * 0.013) + 9 * sin(y * 0.09),
  rim = (x, z) => { const a = atan2(x, z); const t = (k, o) => 4 * abs(((((a / (2 * PI)) * k + o) % 1) + 1) % 1 - 0.5) - 1; return 1192 + 26 * t(5, 0.3) + 17 * t(8, 0.1) + 10 * t(17, 0.6) + 5 * t(31, 0.2); },
  PIECES = {
    R: (x, y, z) => max(x - crackX(y), behind(x, y) - z, y - rim(x, z)), L: (x, y, z) => max(crackX(y) - x, behind(x, y) - z, y - rim(x, z)),
    B: (x, y, z) => max(z - behind(x, y), y - rim(x, z)), egg: (x, y, z) => rim(x, z) - y,
  };

/* ---------- his face. Told from its own middle, so that the seed can wear it too ---------- */
const faceZ = (x, y) => 215 + 175 * Math.sqrt(max(0.02, 1 - ((x - 98) / 222) ** 2 - ((y - 655) / 210) ** 2)),
  on = (x, y, d = 0) => [x, y, faceZ(x, y) + d],
  UP = [[9, 677], [60, 690], [135, 698], [148, 702], [200, 684], [242, 658]], LOW = [[9, 677], [40, 712], [80, 738], [140, 752], [190, 738], [225, 700], [242, 658]],
  arc = (rows, r, d) => { const P = Array.from({ length: 11 }, (_, i) => { const x = mix(14, 238, i / 10), y = line(rows, x); return on(x, y, d); }); return P.slice(1).map((p, i) => capsule(P[i], p, r, r)); };
const FACE = [
  [ball(98, 655, 215, 222, 208, 178)],
  // brows, cheeks, chin, nose
  [ball(35, 628, faceZ(35, 628) - 16, 70, 52, 38), { k: 0.03 }], [ball(258, 622, faceZ(258, 622) - 16, 52, 52, 36), { k: 0.03 }], [ball(165, 800, faceZ(165, 800) - 14, 60, 34, 34), { k: 0.03 }],
  [capsule(on(-45, 520, -4), on(20, 494, 2), 14, 16), { k: 0.024 }], [capsule(on(20, 494, 2), on(84, 512, 0), 16, 11), { k: 0.024 }], [capsule(on(172, 506, 0), on(215, 494, 0), 11, 13), { k: 0.022 }], [capsule(on(215, 494, 0), on(262, 520, -4), 13, 10), { k: 0.022 }],
  [ball(25, 560, faceZ(25, 560) + 6, 56, 25, 24), { sub: true, k: 0.022 }], [ball(202, 555, faceZ(202, 555) + 8, 44, 24, 24), { sub: true, k: 0.02 }],
  [ball(26, 564, faceZ(26, 564) - 22, 46, 24, 30), { k: 0.004 }], [ball(202, 559, faceZ(202, 559) - 22, 37, 22, 30), { k: 0.004 }],
  [capsule(on(122, 545, -6), on(140, 612, 26), 13, 27), { k: 0.022 }], [ball(112, 630, faceZ(112, 630) + 8, 20, 17, 20), { k: 0.012 }], [ball(172, 627, faceZ(172, 627) + 8, 18, 17, 20), { k: 0.012 }],
  // the open mouth
  [(x, y, z) => max(line(UP, x) - y, y - line(LOW, x), abs(x - 125.5) - 116, faceZ(x, y) - 74 - z) * 0.7, { sub: true, k: 0.006 }],
  ...arc(UP, 8, 1).map((f) => [f, { k: 0.008 }]), ...arc(LOW, 10, 2).map((f) => [f, { k: 0.008 }]),
];
const jaw = (x, y) => step(line(UP, x) + 4, line(UP, x) + 26, y) * step(262, 222, x) * step(-70, 6, x + (y - 677) * 0.3) * step(890, 850, y);

// where the painting shows his legs in front of the bowl
const rooted = (x, y) => y > 1225 && (x < line([[1225, -330], [1290, -195], [1420, -180]], y) || x > line([[1225, 450], [1320, 330], [1420, 265]], y));
// whichever way the egg itself looks there; what looks elsewhere, and is not hidden behind him, is the edge of a break
const broken = (x, y, z, n) => { const e = 2, g = [egg(x + e, y, z) - egg(x - e, y, z), egg(x, y - e, z) - egg(x, y + e, z), egg(x, y, z + e) - egg(x, y, z - e)], l = hypot(...g) || 1; return y < 1330 && !rooted(x, y) && g[2] / l > 0.24 && (g[0] * n[0] + g[1] * n[1] + g[2] * n[2]) / l < 0.72; };

function make() {
  const parts = [], add = (p) => parts.push(part(p)), raw = (name, of, f) => { const m = new Raw(false); f(m); parts.push({ name, raw: m.mesh, of }); };
  /* ---------- shell and lining ---------- */
  const BOX = { R: [-490, 300, 366, 1250, -140, 460], L: [40, 490, 366, 1250, -140, 440], B: [-490, 490, 366, 1250, -460, -40], egg: [-490, 490, 1150, 1480, -460, 460] };
  for (const n in PIECES) {
    const cut = PIECES[n];
    add({ name: 'shell ' + n, box: BOX[n], cell: 9, tris: { R: 4200, L: 2500, B: 4600, egg: 4200 }[n], skin: n, of: n === 'egg' ? 'bowl' : 'shell', lay: 'front', turns: [0.16, 0.45], broken, ...(n === 'egg' ? { bare: rooted } : {}), prims: [form((x, y, z) => {
      const e = egg(x, y, z);
      if (e > 60 || e < -90) return max(e, -(e + 30), cut(x, y, z));
      const w = step(150, 260, z);
      let o = e;
      if (w > 0) o += w * 14 * sunk(x, y);
      if (w < 1) o += (1 - w) * 44 * step(15, 7, crazed(x, y, z));
      return max(o, -(e + 30), cut(x, y, z) + 0.8);
    }, W)] });
    add({ name: 'lining ' + n, box: BOX[n], cell: 13, tris: { R: 900, L: 600, B: 1000, egg: 900 }[n], skin: n, of: 'lining', prims: [form((x, y, z) => { const e = egg(x, y, z); return max(e + 26 - 5 * sin(x * 0.045) * sin(y * 0.05) * sin(z * 0.05 + 1), -(e + 47), cut(x, y, z) + 2); }, W)] });
  }
  for (const n of ['R', 'L']) add({ name: 'face ' + n, box: n === 'R' ? [-135, 300, 436, 876, 180, 450] : [140, 330, 436, 876, 150, 440], cell: n === 'R' ? 6.4 : 6.6, tris: n === 'R' ? 4200 : 1300, skin: (x, y) => (n === 'R' ? { R: 1 - jaw(x, y), jaw: jaw(x, y) } : 'L'), of: 'shell', lay: 'front', prims: [
    // only what stands out of the shell, and only this side of the crack
    ...FACE.map(([f, o = {}]) => form(f, { ...W, ...o })), form((x, y, z) => -max(-(egg(x, y, z) + 24), PIECES[n](x, y, z) + 0.8), { ...W, sub: true }),
  ] });

  /* ---------- the sun behind him ---------- */
  const [HX, HY, HZ] = [-6, 676, -215], RING = 362, h1 = [[B.halo, 1]],
    P = (deg, r, u = 0, z = 0) => { const a = (deg * PI) / 180; return at(HX + r * sin(a) + u * cos(a), HY - r * cos(a) + u * sin(a), HZ + z); };
  raw('ring', 'gold', (m) => {
    const F = (a, r, h) => { const p = at(HX, HY, HZ); return [p[0] + r * K * sin(a), p[1] + r * K * cos(a), p[2] + h * K]; };
    // only as far round as it stands clear of the egg: nothing of it may be seen in his husk when that is open
    m.hoop(F, 352, 374, 11, 48, () => 0x888888, h1, { from: -1.78, to: 1.78 });
    m.hoop(F, 310, 322, 8, 44, () => 0x888888, h1, { from: -1.6, to: 1.6 });
    // little windows between the two
    for (let i = -6; i < 6; i++) { const d = i * 15 + 7.5; m.tube([-1, -0.5, 0, 0.5, 1].map((t) => P(d + t * 6.2, 319 + 35 * cos(t * PI / 2))), 5 * K, 5, 0x888888, h1); }
  });
  raw('ironwork', 'gold', (m) => {
    for (const [d, k] of [[0, 1], [45, 1.1], [90, 1.18], [270, 1.3], [315, 1.1]]) {
      const q = (u, v, z = 0) => P(d, RING + v * k, u * k, z), side = [cos((d * PI) / 180), -sin((d * PI) / 180), 0];
      m.ray(q(0, 150), q(0, 268), 13 * k * K, 9 * K, side, 0x888888, 0x888888, h1, 0.16);
      m.ray(q(0, -46), q(0, 176), 13 * k * K, 11 * K, side, 0x888888, 0x888888, h1, 0.32);
      m.ray(q(-40, 156), q(40, 156), 7 * k * K, 7 * K, [0, 0, 1], 0x888888, 0x888888, h1, 0.5);
      for (const s of [-1, 1]) {
        // each scroll sets out from the stem and curls away from it
        const curl = (cu, cv, r, a0, way, turns, w) => m.tube(Array.from({ length: 19 }, (_, i) => { const t = i / 18, a = a0 + way * t * turns * 2 * PI, R = r * (1 - 0.74 * t); return q(s * (cu + R * cos(a)), cv + R * sin(a), 3); }), Array.from({ length: 19 }, (_, i) => w * k * K * (1 - 0.35 * (i / 18)) * (i === 18 ? 1.7 : 1)), 5, 0x888888, h1);
        curl(56, 60, 52, -PI * 0.95, 1, 1.25, 7.5); curl(44, 122, 40, -PI * 0.9, 1, 1.2, 6.5); curl(78, 98, 24, PI * 1.2, -1, 1.1, 5); curl(30, 186, 26, -PI * 0.9, 1, 1.15, 5.2); curl(66, 150, 17, PI * 1.1, -1, 1.1, 4.4);
        m.tube([q(s * 8, 4), q(s * 40, 14), q(s * 84, 2)], 7 * k * K, 5, 0x888888, h1);
      }
    }
  });
  raw('spikes', 'iron', (m) => {
    for (const d of [24, 69, 109, 251, 291, 336]) {
      const side = [cos((d * PI) / 180), -sin((d * PI) / 180), 0], q = (u, v, z = 8) => P(d, v, u, z);
      m.ray(q(0, d === 109 || d === 251 ? 410 : 296), q(0, 640), 9 * K, 9 * K, side, 0x888888, 0x888888, h1, 0.12);
      m.ray(q(0, 508), q(0, 672), 15 * K, 11 * K, side, 0x888888, 0x888888, h1, 0.16);
      for (const s of [-1, 1]) { m.ray(q(0, 530), q(s * 26, 506), 6 * K, 6 * K, [0, 0, 1], 0x888888, 0x888888, h1, 0.2); m.ray(q(0, 420), q(s * 22, 396), 7 * K, 7 * K, [0, 0, 1], 0x888888, 0x888888, h1, 0.2); }
    }
  });
  [11.5, 34, 57, 80, 101].flatMap((d) => [d, -d]).forEach((d, i) => {
    const long = [188, 196, 210, 190, 182][i >> 1] * rnd(0.94, 1.08), wide = long * 0.46, z = -26 - 14 * (i % 3), o = (d * PI) / 180, s = i % 2 ? -1 : 1;
    parts.push(sheet({ name: 'petal', of: (i >> 1) % 2 ? 'torn' : 'petal', nu: 5, na: 4, a0: -1, a1: 1, P: (u, a) => {
      const r = 338 + long * (1 - u), t = a * wide * s, up = 24 * a * a + 30 * (1 - u) ** 2 - 12;
      return [HX + r * sin(o) + t * cos(o), HY - r * cos(o) + t * sin(o), HZ + z + up];
    }, uv: (u, a) => [a / 2 + 0.5, u], bone: () => ({ halo: 1 }) }));
  });

  // and darker ones within, that fill the windows
  for (let i = 0; i < 12; i++) {
    const d = (i - 5.5) * 16.5, r0 = 236 + 84 * step(25, 75, abs(d)), o = (d * PI) / 180, z = -30 - 9 * (i % 2);
    parts.push(sheet({ name: 'petal', of: 'dusk', nu: 3, na: 2, a0: -1, a1: 1, P: (u, a) => { const r = r0 + (386 - r0) * (1 - u), t = a * 66; return [HX + r * sin(o) + t * cos(o), HY - r * cos(o) + t * sin(o), HZ + z + 12 * a * a]; }, uv: (u, a) => [a / 2 + 0.5, u], bone: () => ({ halo: 1 }) }));
  }

  /* ---------- arms ---------- */
  for (let i = 0; i < ARMS; i++) {
    const E = 'e' + i, H = 'w' + i, fe = rig.FRAMES[B[E]], fh = rig.FRAMES[B[H]], l = fe.l / K, big = i === 5 || i === 6 ? 1.2 : 1.1, flip = [1, -1, 1, -1, 1, 1, -1, -1, 1, -1][i],
      inH = (f, o = {}) => along(H, (x, y, z) => f((x * flip) / big, y / big, z / big) * big, o), mid = (f, y) => f.o.map((v, k) => v + f.y[k] * y * K),
      my = (p) => { const m = at(...p); return ((m[0] - fh.o[0]) * fh.y[0] + (m[1] - fh.o[1]) * fh.y[1] + (m[2] - fh.o[2]) * fh.y[2]) / K / big; };
    add({ name: E, near: [mid(fe, l / 2), l / 2 + 56], cell: 6, tris: 340, skin: E, of: 'hand', prims: [along(E, (x, y, z) => { const r = line([[-34, 34], [l * 0.3, 33], [l * 0.75, 25], [l + 8, 21]], y) * big; return max(hypot(x, z * 1.08) - r, -40 - y, y - l - 10) * 0.9; }), along(E, ball(0, l + 4, 0, 21 * big, 24, 18 * big), { k: 0.01 }), form((x, y, z) => egg(x, y, z) + 14, { ...W, sub: true })] });
    const pray = [2, 3, 5, 6].includes(i), wave = i < 2 || i === 8, bless = i === 4, prims = [inH(capsule([0, -8, 0], [0, 26, 0], 19, 25)), inH(ball(0, 42, 0, 31, 38, 14), { k: 0.014 })];
    for (let f = 0; f < 4; f++) {
      const x = -22 + f * 14.6, spread = wave || i === 7 || i === 9 ? 0.16 : 0.02, a = (x / 22) * spread, c = bless ? [0.25, 0.5, 1.7, 1.85][f] : pray ? 0.04 : 0.18 + 0.08 * f, L = [30, 34, 31, 25][f] * 1.12;
      let p = [x, 74 - abs(f - 1.4) * 3, 1], q = 0;
      for (const [k, t] of [[1, 0.5], [0.72, 1], [0.6, 0.8]]) { q += c * t; const n = [p[0] + sin(a) * L * k, p[1] + cos(q) * L * k, p[2] - sin(q) * L * k]; prims.push(inH(capsule(p, n, 8.6 - (k < 1 ? 1 : 0), k < 0.7 ? 5.4 : 7.6), { k: 0.005 })); p = n; }
    }
    prims.push(inH(capsule([20, 18, -3], [33, 48, pray ? 0 : -10], 11, 9), { k: 0.012 }), inH(capsule([33, 48, pray ? 0 : -10], [pray ? 30 : 38, 76, pray ? -2 : -20], 8.6, 6), { k: 0.006 }));
    add({ name: H, near: [mid(fh, 60 * big), 86 * big], cell: 4.4, tris: 1000, skin: (...p) => { const t = step(56, 80, my(p)); return { [H]: 1 - t, ['k' + i]: t }; }, of: 'hand', prims });
  }

  /* ---------- legs of root ---------- */
  const LEGS = {
    R: [[1205, -306, 62], [1267, -313, 95], [1330, -321, 103], [1394, -334, 105], [1457, -344, 88], [1530, -344, 84], [1584, -339, 90], [1660, -336, 84]],
    L: [[1205, 396, 54], [1299, 421, 88], [1373, 405, 95], [1447, 395, 84], [1531, 384, 68], [1584, 390, 74], [1660, 391, 76]],
  };
  for (const n in LEGS) {
    const rows = LEGS[n], c = (y) => line(rows.map((r) => [r[0], r[1]]), y), w = (y) => line(rows.map((r) => [r[0], r[2]]), y), x0 = c(1660), roots = [], s = n === 'R' ? -1 : 1;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 2 * PI + rnd(-0.2, 0.2), far = rnd(165, 250) * (cos(a - PI / 2) * s > 0.5 ? 1.1 : 0.9), b = a + rnd(-0.35, 0.35), p = (r, y, q = a) => [x0 + r * sin(q), y, r * 0.92 * cos(q)];
      roots.push(form(capsule(p(52, 1530), p(112, 1636), 30, 23), { ...W, k: 0.012 }), form(capsule(p(112, 1636), p(mix(112, far, 0.55), 1672, (a + b) / 2), 22, 14), { ...W, k: 0.007 }), form(capsule(p(mix(112, far, 0.55), 1672, (a + b) / 2), p(far, 1689, b), 13, 3), { ...W, k: 0.005 }));
    }
    const knot = rows[3];
    add({ name: 'leg ' + n, box: [x0 - 280, x0 + 280, 1140, 1700, -262, 262], cell: 8.6, tris: 5200, skin: (x, y) => { const a = step(1395, 1480, y), b = step(1545, 1615, y); return { ['th' + n]: 1 - a, ['kn' + n]: a * (1 - b), ['ft' + n]: a * b }; }, of: 'bark', lay: 'front', bare: (x, y) => y > 1610 || abs(x - c(y)) > w(y) * 1.12, prims: [
      form((x, y, z) => { const a = atan2(x - c(y), z), q = 11 * sin(5 * a + y * 0.02 + 1.6 * sin(y * 0.013)) + 6 * sin(9 * a - y * 0.032) + 4 * sin(14 * a + y * 0.05); return max(hypot(x - c(y), z * 1.04) - w(y) + 6 - q, 1212 - y, y - 1690) * 0.72; }, W), form((x, y, z) => egg(x, y, z) + 16, { ...W, sub: true }),
      form((x, y, z) => hypot(hypot(x - knot[1] - 26 * s, y - knot[0] + 10) - 26, z - 96) - 11, { ...W, k: 0.012 }), ...roots,
    ] });
  }
  const twig = (bone, pts, r) => raw('twig', 'bark', (m) => { const n = pts.length, P2 = Array.from({ length: n * 3 - 2 }, (_, i) => { const a = Math.min(n - 2, (i / 3) | 0), t = i / 3 - a, z = 6 * sin(i * 2.4); return at(mix(pts[a][0], pts[a + 1][0], t) + 5 * sin(i * 3), mix(pts[a][1], pts[a + 1][1], t) + 5 * cos(i * 2), mix(pts[a][2], pts[a + 1][2], t) + z); }); m.tube(P2, P2.map((_, i) => K * r * (1 - 0.8 * (i / (P2.length - 1)))), 5, 0x888888, [[B[bone], 1]]); });
  for (const [b, r, ...pts] of [
    ['thR', 15, [-400, 1370, 20], [-492, 1325, 40], [-561, 1309, 60], [-614, 1362, 70]], ['thR', 17, [-400, 1350, 0], [-466, 1257, 10], [-534, 1204, 30], [-577, 1167, 40]], ['thR', 9, [-470, 1256, 10], [-484, 1214, 0], [-482, 1168, -10]], ['thR', 9, [-520, 1318, 48], [-566, 1270, 90], [-606, 1262, 100]],
    ['thR', 13, [-360, 1360, -70], [-430, 1290, -140], [-500, 1270, -190]], ['knR', 9, [-420, 1440, 30], [-494, 1452, 50], [-530, 1420, 60]], ['knR', 9, [-280, 1470, 40], [-232, 1450, 70], [-206, 1478, 80]],
    ['thL', 17, [460, 1372, 10], [543, 1304, 30], [574, 1230, 40], [606, 1199, 40]], ['thL', 10, [543, 1304, 30], [600, 1306, 60], [636, 1318, 70]], ['thL', 10, [440, 1330, 30], [466, 1262, 60], [470, 1210, 70]], ['thL', 13, [430, 1360, -70], [510, 1290, -140], [560, 1280, -180]], ['knL', 9, [330, 1450, 30], [282, 1448, 50], [262, 1478, 60]], ['knL', 9, [450, 1470, 20], [508, 1476, 30], [534, 1450, 34]],
  ]) twig(b, pts, r);
  const F = (bone, x, y, z, r, out = [rnd(-0.6, 0.6), rnd(-0.5, 0.3), 1]) => parts.push(bloom({ at: [x, y, z], out, r: r * 0.86, spin: rnd(0, 6), bone }));
  F('thR', -386, 1309, 104, 34); F('thR', -323, 1373, 110, 32); F('thR', -574, 1163, 46, 30); F('thR', -484, 1166, -8, 27); F('thR', -616, 1364, 74, 28); F('thR', -608, 1260, 104, 24); F('thR', -502, 1268, -194, 32, [-0.6, -0.4, -1]);
  F('thL', 421, 1431, 96, 32); F('thL', 474, 1206, 74, 34); F('thL', 606, 1196, 44, 34); F('thL', 640, 1318, 74, 28); F('thL', 574, 1234, 50, 28); F('thL', 562, 1278, -184, 32, [0.6, -0.4, -1]);
  for (const [b, x, y, z, d] of [['thR', -548, 1306, 60, [-0.4, 1, 0.3]], ['thR', -520, 1212, 24, [0.5, -1, 0.4]], ['thR', -592, 1300, 66, [-1, 0.5, 0.2]], ['thL', 590, 1212, 42, [1, 0.5, 0.4]], ['thL', 552, 1290, 34, [0.4, 1, 0.5]], ['thL', 612, 1312, 62, [0.6, 1, 0.2]], ['thL', 468, 1240, 66, [-1, -0.5, 0.6]]]) parts.push(leaf({ at: [x, y, z], out: [0, 0, 1], dir: d, r: 58, bone: b }));

  /* ---------- the seed ---------- */
  const SY = 960, k = 0.47, kernel = (x, y, z) => { const t = (y - SY) / 150, w = 126 * (1 + 0.26 * clamp(t, -1.2, 1.2)), q = hypot(x / w, z / w, t), g = hypot(x / w / w, z / w / w, t / 150); return ((q * (q - 1)) / max(g, 1e-6)) * 0.9; },
    // a place on the seed, in the space of his face
    mine = (x, y, z) => [x / k + 104, (y - SY - 14) / k + 660, (z - 140) / k + 390];
  add({ name: 'kernel', box: [-150, 150, 800, 1126, -150, 150], cell: 6, tris: 1500, skin: 'seed', of: 'seed', prims: [form((x, y, z) => { const a = atan2(x, z); return kernel(x, y, z) - 3 * sin(a * 9) * step(1, 0.5, abs(y - SY) / 150); }, W)] });
  add({ name: 'husk', box: [-150, 150, 796, 1000, -150, 150], cell: 5, tris: 1500, skin: 'seed', of: 'shell', prims: [form((x, y, z) => { const e = kernel(x, y, z), a = atan2(x, z); return max(e - 9, -(e + 4), y - 884 - 24 * (4 * abs(((a * 1.27 + 5) % 1) - 0.5) - 1) + 60 * step(0.2, 0.9, cos(a))) * 0.8; }, W)] });
  add({ name: 'little face', box: [-122, 122, 866, 1084, 40, 178], cell: 4, tris: 2800, skin: 'seed', of: 'shell', lay: 'front', onto: (x, y) => { const p = mine(x, y, 0); return [p[0] + rig.mid, p[1]]; }, prims: [
    ...FACE.map(([f, o = {}]) => form((x, y, z) => f(...mine(x, y, z)) * k, { ...W, ...o, ...(o.k ? { k: o.k * k } : {}) })), form((x, y, z) => kernel(x, y, z) + 10, { ...W, sub: true }),
  ] });
  raw('stem', 'bark', (m) => m.tube([[0, 830, 0], [3, 800, 2], [-2, 772, 0], [2, 746, 0]].map((p) => at(...p)), [13, 10, 8, 9].map((v) => v * K), 6, 0x888888, [[B.stem, 1]]));
  for (const s of [1, -1]) for (const [d, r] of [[[s, -0.55, 0.25], 118], [[s * 0.7, -0.9, -0.3], 78]]) parts.push(leaf({ at: [s * 4, 752, 0], out: [0, -1, 0.3], dir: d, r, wide: 0.62, curl: 0.35, bone: s > 0 ? 'sl' : 'sr' }));
  F('stem', 0, 738, 8, 34, [0.1, -0.7, 0.8]);
  return parts;
}
await sculpted(import.meta.url, 'pippin', { main: make });
