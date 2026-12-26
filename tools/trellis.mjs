// A trellis of the Painted Orchards, after the arches in concept-art/realms/02_painted_orchards/option_a_blossom_trellis.jpg: two mended columns, an
// arch of lattice between them, vines, blossom and pears of pearl, and a gold ring on top to tie a strand to (js/trellis.js). Run tools/orchard.py
// trellis first. Written in millimetres: x out from the middle, h up from the floor.
import { sculpted, studio, line, step, mix, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR, Raw } from './orchard.mjs';
import { SNAP } from '../js/orchardrig.js';

const S = studio('trellis'),
  { rig, K, form, part, sheet, bloom, leaf } = S,
  B = rig.BONES,
  H = (h) => rig.floor - h, // a height, down the page
  COL = 560, SPRING = 2090, IN = 478, OUT = 642;
let seed = 7;
const rnd = (a = 0, b = 1) => a + (b - a) * ((seed = (seed * 16807) % 2147483647) / 2147483647);
// where it breaks: a jagged plane, tipped a little
const snap = (s, x, h, z) => { const q = x - s * COL; return h - (s > 0 ? SNAP[0] : SNAP[1]) - s * 0.42 * q - 0.3 * z - 16 * sin(q * 0.055 + 1) * sin(z * 0.06) - 9 * sin(q * 0.13) - 7 * sin(z * 0.17 + 2); },
  piece = (x, h, z = 0) => { const s = x < 0 ? -1 : 1; return h < SPRING && snap(s, x, h, z) < 0 ? 'base' : (h < SPRING ? 'col' : 'arc') + LR(s); };

function make() {
  const parts = [], add = (p) => parts.push(part(p)), all = { whole: true };
  const f = (g, o = {}) => form((x, y, z) => g(x, H(y), z), { ...all, ...o });
  const square = (x, z, r, n = 8) => (Math.pow(Math.pow(abs(x), n) + Math.pow(abs(z), n), 1 / n) - r);
  for (const s of SIDES) {
    const n = LR(s), X = (x) => x - s * COL, S0 = s > 0 ? SNAP[0] : SNAP[1];
    const shaft = (x, h, z) => { const r = line([[250, 104], [300, 98], [900, 94], [1880, 80]], h); return max(hypot(X(x), z) - r, 240 - h, h - 1886); },
      foot = (x, h, z) => min(max(square(X(x), z, 150), h - 170, -h) , max(square(X(x), z, 134), h - 205, 160 - h), hypot(hypot(X(x), z) - 104, h - 228) - 27, hypot(hypot(X(x), z) - 95, h - 276) - 17);
    const box = (a, b, w = 170) => [s * COL - w, s * COL + w, H(b), H(a), -w, w];
    add({ name: 'foot', box: box(0, S0 + 90), cell: 9, tris: 900, skin: 'base', of: 'stone', prims: [f(foot), f((x, h, z) => max(shaft(x, h, z), snap(s, x, h, z)))] });
    add({ name: 'shaft', box: box(S0 - 90, 1900, 120), cell: 9, tris: 700, skin: 'col' + n, of: 'stone', prims: [f((x, h, z) => max(shaft(x, h, z), -snap(s, x, h, z)))] });
    // what mends it is what it breaks along
    add({ name: 'mend', box: box(S0 - 110, S0 + 110, 120), cell: 5, tris: 500, skin: 'base', of: 'gold', prims: [f((x, h, z) => max(abs(hypot(X(x), z) - 95) - 4.5, abs(snap(s, x, h, z)) - 5) * 0.8)] });
    // the capital: a gold bell of leaves between two rings
    add({ name: 'bell', box: box(1850, 2030, 150), cell: 5.4, tris: 1700, skin: 'col' + n, of: 'gold', prims: [
      f((x, h, z) => { const a = atan2(X(x), z), r = line([[1870, 82], [1930, 92], [2005, 128]], h), l = abs(sin(a * 4)), k = step(1880, 1990, h); return max(hypot(X(x), z) - r - 9 * l * k + 5 * step(0.9, 1, abs(cos(a * 8))), 1868 - h, h - 2012) * 0.8; }),
      f((x, h, z) => hypot(hypot(X(x), z) - 88, h - 1872) - 11), ...[0, 1, 2, 3].map((i) => { const a = PI / 4 + i * PI / 2, cx = s * COL + 132 * sin(a), cz = 132 * cos(a); return f((x, h, z) => { const u = (x - cx) * sin(a) + (z - cz) * cos(a), w = (x - cx) * cos(a) - (z - cz) * sin(a); return max(abs(hypot(u, h - 1982) - 17) - 6.5, abs(w) - 13); }); }),
    ] });
    add({ name: 'slab', box: box(1990, 2100, 172), cell: 8, tris: 260, skin: 'col' + n, of: 'stone', prims: [f((x, h, z) => max(square(X(x), z, 142), 2010 - h, h - 2040)), f((x, h, z) => max(square(X(x), z, 160), 2036 - h, h - SPRING))] });

    /* the arch: four rails, and lattice between them */
    const R = (x, h) => hypot(x, h - SPRING), A = (x, h) => atan2(s * x, h - SPRING), // 0 at the top
      half = (g) => f((x, h, z) => max(g(x, h, z), SPRING - h, -s * x + 0.5));
    add({ name: 'rails', box: [s > 0 ? 0 : -660, s > 0 ? 660 : 0, H(2750), H(2085), -125, 125], cell: 8.4, tris: 2300, skin: 'arc' + n, of: 'stone', prims: [
      ...[IN, OUT].flatMap((r) => [-1, 1].map((q) => half((x, h, z) => max(abs(R(x, h) - r) - (r === IN ? 15 : 18), abs(z - q * 96) - 17)))),
      // slats across it
      ...[14, 32, 50, 68].map((d) => { const a = d * PI / 180; return half((x, h, z) => { const u = s * x * sin(a) + (h - SPRING) * cos(a) - OUT, w = s * x * cos(a) - (h - SPRING) * sin(a); return max(abs(u - 24) - 10, abs(w) - 17, abs(z) - 122); }); }),
    ] });
    const lattice = new Raw(false), at = (a, r, z) => [s * r * sin(a) * K, (SPRING + r * cos(a)) * K, z * K];
    for (const z of [-96, 96]) for (let i = 0; i < 7; i++) { const a = (i / 7) * PI / 2, b = ((i + 1) / 7) * PI / 2; for (const [p, q] of [[IN, OUT], [OUT, IN]]) lattice.tube([0, 0.5, 1].map((t) => at(mix(a, b, t), mix(p, q, t), z + (p === IN ? 4 : -4))), 7.5 * K, 5, 0x888888, [[B['arc' + n], 1]]); }
    parts.push({ name: 'lattice', raw: lattice.mesh, of: 'gold' });
  }
  // the ring on top of it, over a boss of stone
  add({ name: 'boss', box: [-70, 70, H(2800), H(2600), -130, 130], cell: 7, tris: 500, skin: 'key', of: 'stone', prims: [f((x, h, z) => max(square(x * 1.5 - (h - 2700) * 0.2 * Math.sign(x), z * 0.72, 84, 6), 2610 - h, h - 2768) * 0.7)] });
  add({ name: 'ring', box: [-90, 90, H(3040), H(2750), -40, 40], cell: 4.4, tris: 1500, skin: 'key', of: 'gold', prims: [
    f((x, h, z) => hypot(hypot(x, h - 2932) - 58, z) - 11), f((x, h, z) => max(hypot(x, z) - line([[2766, 44], [2790, 24], [2830, 15], [2878, 20]], h), 2764 - h, h - 2880)), f((x, h, z) => hypot(x, h - 2815, z) - 24),
    f((x, h, z) => max(hypot(x, z) - line([[2985, 13], [3036, 0.5]], h), 2985 - h, h - 3036)),
  ] });
  for (let i = 0; i < 4; i++) {
    const [x, y] = rig.tree.find((t) => t[0] === 'pear' + i)[2], h = H(y), g = new Raw(false);
    g.tube([[x, h + 30, 0], [x + 2, h, 0], [x, h - 62, 0]].map((p) => p.map((v) => v * K)), 2.6 * K, 4, 0x888888, [[B['pear' + i], 1]]);
    parts.push({ name: 'thread', raw: g.mesh, of: 'gold' });
    add({ name: 'pear', box: [x - 56, x + 56, H(h - 40), H(h - 190), -56, 56], cell: 4, tris: 620, skin: 'pear' + i, of: 'pear', prims: [f((a, b, z) => { const t = h - b, r = line([[58, 5], [70, 16], [92, 27], [122, 44], [150, 41], [168, 20], [176, 2]], t); return max(hypot(a - x, z) - r, 56 - t, t - 177) * 0.8; })] });
    for (const q of [-1, 1]) parts.push(leaf({ at: [x + 4 * q, H(h - 56), 0], out: [0, -1, 0.4 * q], dir: [q, -0.35, 0.5 * q], r: 80, bone: 'pear' + i }));
  }

  /* ---------- vines ---------- */
  // they are parted wherever it breaks. P(t) => [x, h, z], r(t)
  const vines = [], vine = (P, r, n = 60) => {
    let run = [], rad = [], was = null;
    const end = () => { if (run.length > 1) { const m = new Raw(false); m.tube(run.map((p) => p.map((v) => v * K)), rad.map((v) => v * K), 6, 0x888888, [[B[was], 1]]); parts.push({ name: 'vine', raw: m.mesh, of: 'bark' }); } run = []; rad = []; };
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = P(t), k = piece(...p);
      if (was && k !== was) { run.push(P((i - 0.05) / n)); rad.push(r(t) * 0.5); end(); }
      was = k;
      run.push(p); rad.push(r(t));
    }
    end();
    vines.push(P);
  };
  for (const s of SIDES) for (const [turn, o, w] of [[1, 0.4, 25], [-1, 2.2, 20]]) {
    // out of the floor, round the column twice, over the capital and away up the arch
    vine((t) => {
      const h = t < 0.08 ? -20 + 90 * (t / 0.08) : line([[0.08, 70], [0.2, 330], [0.62, 1900], [0.7, 2110], [1, 2600]], t),
        a = o + turn * (t < 0.62 ? t * 13 : 8.06 + (t - 0.62) * 6);
      if (t <= 0.7) { const r = line([[0, 300], [0.05, 215], [0.12, 186], [0.2, 118], [0.55, 104], [0.62, 128], [0.66, 182], [0.7, 150]], t); return [s * COL + r * sin(a), h, r * cos(a)]; }
      const q = (t - 0.7) / 0.3, b = mix(PI / 2 - 0.02, 0.12, q), r = 570 + 95 * sin(q * 9 + o), z = 118 * cos(q * 7 + o * 2) * turn;
      return [s * r * sin(b), SPRING + r * cos(b), z];
    }, (t) => w * line([[0, 1.5], [0.12, 1.1], [0.6, 0.75], [1, 0.22]], t) + 1.5 * sin(t * 90), 96);
    // its roots
    for (let i = 0; i < 3; i++) { const a = o + (i - 1) * 0.8, r0 = 215; vine((t) => [s * COL + (r0 + 190 * t) * sin(a + 0.3 * sin(t * 4 + i)), 26 - 34 * t + 10 * sin(t * 8), (r0 + 190 * t) * cos(a + 0.3 * sin(t * 4 + i))], (t) => w * 0.7 * (1 - 0.85 * t), 10); }
  }

  /* ---------- blossom and leaves, where the vines run ---------- */
  const cluster = (p, r, n) => {
    const [x, h, z] = p, bone = piece(x, h, z), s = x < 0 ? -1 : 1, mid = h > SPRING ? [0, SPRING, 0] : [s * COL, h - 40, 0], o = [x - mid[0], h - mid[1], z - mid[2]], l = hypot(...o) || 1, out = o.map((v) => v / l);
    for (let i = 0; i < n; i++) {
      const d = [0, 1, 2].map((k) => out[k] * rnd(0.25, 0.9) + rnd(-0.75, 0.75)), m = hypot(...d) || 1, e = d.map((v) => v / m), q = r * rnd(0.55, 1);
      parts.push(bloom({ at: [x + e[0] * q, H(h + e[1] * q), z + e[2] * q], out: [e[0], -e[1], e[2]], r: rnd(30, 46), spin: rnd(0, 6), bone, of: rnd() < 0.36 ? 'rose' : 'blossom' }));
    }
    for (let i = 0; i < n / 2; i++) { const d = [0, 1, 2].map((k) => out[k] * 0.6 + rnd(-1, 1)); parts.push(leaf({ at: [x, H(h), z], out: [out[0], -out[1] - 0.2, out[2] + 0.1], dir: [d[0], -d[1], d[2]], r: r * rnd(1.4, 2), bone })); }
  };
  vines.filter((_, i) => i % 4 === 0).forEach((P, i) => {
    for (const t of [0.36, 0.52]) cluster(P(t + 0.05 * (i % 2)), 42, 4);
    for (const t of [0.73, 0.77, 0.82, 0.865, 0.91, 0.955]) cluster(P(t), 78, 11);
  });
  return parts;
}
await sculpted(import.meta.url, 'trellis', { main: make }, 'trellis');
