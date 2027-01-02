// What grew on the wrecks: great shells, coral, barnacles and the chalk they grew on.
import { TAU } from '../../../gfx.js';
import { at } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { add, cross, mix3, pick, sub, unit } from './bench.js';
import { INK } from './materials.js';
import { Ch, N, curve, fitStone, place } from './parts.js';

const { sin, cos, max, min, abs, floor, PI } = Math;
const HUSK = ['husk', [1, 1, 1]], OUT = [0.6, 0.53, 0.43], LIP = [0.86, 0.8, 0.7], ROSE = [0.86, 0.73, 0.72], MINT = [0.62, 0.78, 0.73], MILK = [0.92, 0.91, 0.88], GOLD = [0.78, 0.68, 0.52];
// mother of pearl: its colour runs in the bands it grew in
const lustre = (r, t) => { const q = 0.5 + 0.5 * sin(t * 5 + 3.4 * r + 2.2 * sin(r * 4 + t * 3)), w = 0.5 + 0.5 * sin(t * 8 - r * 9 + 2 * sin(r * 5)), c = mix3(mix3(ROSE, MILK, q), MINT, 0.55 * w * (1 - q)); return mix3(mix3(MILK, c, 0.85), GOLD, 0.22 * (1 - r)); };
// two skins and the rim between them: net(b)[i][j], b 0 is the inside
const skins = (k, A, Z, bright, wrap = false, faceTone) => { const mid = [floor(A.length / 2), floor(A[0].length / 2)], a = A[mid[0]][mid[1]], z = Z[mid[0]][mid[1]], u = sub(A[mid[0] + 1][mid[1]], a), v = sub(A[mid[0]][mid[1] + 1], a), n = cross(u, v), d = sub(a, z), way = n[0] * d[0] + n[1] * d[1] + n[2] * d[2] > 0, o = { around: wrap };
  k.sheet(A, bright ? N('pearl') : HUSK, { ...o, flip: !way, tint: bright ? (r, t) => lustre(r, t) : (r, t) => mix3(OUT, LIP, 0.4 + 0.25 * sin(r * 13 + 2 * sin(t * 9))), tone: faceTone ?? ((r) => 0.62 + 0.45 * r) }); k.sheet(Z, HUSK, { ...o, flip: way, tint: (r, t) => mix3(OUT, LIP, 0.3 + 0.2 * sin(r * 14 + 2 * sin(t * 8))), tone: (r) => 0.68 + 0.45 * r });
  k.sheet(A.at(-1).map((p, j) => [p, mix3(add(p, sub(p, A.at(-3)[j]), 0.12), Z.at(-1)[j], 0.5), Z.at(-1)[j]]), HUSK, { around: false, both: true, tint: () => LIP }); if (!wrap) for (const e of [0, A[0].length - 1]) k.sheet(A.map((r, i) => [r[e], mix3(add(r[e], sub(r[e], r[e ? e - 2 : 2]), 0.1), Z[i][e], 0.5), Z[i][e]]), HUSK, { both: true, tint: () => LIP }); };
// The five blades of the throne grow side by side. Their separation
// depends on the height above the hinge, so neighbouring edges stay
// together as they open, even where the outer lobes are much shorter.
function nacreLeaf(k, {hinge, index}, y, h) {
  const P = place(k, hinge, 0), n = abs(index), rows = 54, cols = 42;
  // Growth lines splay from a narrow waist. All five leaves use the
  // same spread at any given height, including the shorter side pair.
  const groove = (u, t) => cos(8.8 * u + .45 * sin(14 * t + index) + .36 * sin(4 * u + index));
  const on = (u, t, back) => {
    const shoulder = abs(u) ** 3 * t ** 3;
    const lip = t ** 6 * (.013 * sin(12 * u + index) + .008 * cos(19 * u));
    const rise = h * (t - .128 * shoulder + .017 * t * sin(6 * u + index) + lip);
    const f = min(1, rise / 6.4);
    const spread = 1.32 + 1.88 * sin(f * PI * .5);
    const width = .405 + .044 * sin(PI * t) + .024 * sin(3.7 * rise + .6 * index) + .016 * t;
    const x = (index + width * u) * spread;
    const fold = (.042 + .097 * t) * groove(u,t) + .034 * t * sin(21 * u - 3 * t);
    const edge = .57 * u * u + .18 * abs(u) ** 5;
    const curl = (.53 + .23 * n) * t ** 4 + .13 * cos(4.6 * u) * t ** 6;
    const cup = edge + curl - 1.14 * sin(rise * PI / 9.27) + .085 * n;
    const z = cup + fold + .034 * sin(38 * t + 2 * u) - back * (.18 + .42 * (1 - t) + .14 * (1 - u * u));
    return P(x, y + rise, z);
  };
  const face = back => Array.from({length: rows + 1}, (_, i) =>
    Array.from({length: cols + 1}, (_, j) => on(2 * j / cols - 1, i / rows, back)));
  const tone = (t, u) => .52 + .5 * t + .136 * groove(2*u-1,t) - .14 * abs(2*u-1) ** 2;
  skins(k, face(0), face(1), true, false, tone);
  // Roll the lip over the top of the valve and follow its scallops.
  const rim = Array.from({length: cols + 1}, (_, j) => on(2 * j / cols - 1, 1, 0));
  k.tube(rim, t => .051 + .036 * sin(PI * t), N('pearl'), {n: 8});
  // Surface ridges turn with the cup. The rolled inner lip catches
  // light, while the layered back stays chalky from the upper path.
  for (const u of [-.95, .95]) {
    const path = Array.from({length: rows + 1}, (_, i) => on(u, i / rows, 0));
    k.tube(path, t => .026 + .043 * t, N(n === 1 ? 'teal' : 'pink'), {n: 8});
  }
  growth(k, on, 5 + index, 1);
}

// Old oyster edges surviving on the outer face. Sample the shell itself
// so that a ridge follows a tilted valve and ends at the broken lip.
function growth(k, on, seed, size) {
  for (let i = 0; i < 5; i++) {
    const t = .34 + .139 * i + .04 * pick(i, seed), start = -.98 + .23 * pick(seed, i);
    const path = Array.from({length: 25}, (_, j) => {
      const u = start + ( .975 - start) * j / 24;
      return on(u, t - .041 * u * u + .009 * sin(u * 6 + i), 1);
    });
    k.tube(path, f => size * (.012 + .048 * sin(f * PI)), ['husk', i % 2 ? LIP : OUT], {n: 6});
  }
}

WORKS.blade = (k, p, a, w, h, reach, bow, bright = false, y = 0, leaf) => {
  if (leaf) return nacreLeaf(k, leaf, y, h);
  const P = place(k, p, a), I = 30, J = 48, s = p[0] + h, W = bright ? w * 1.22 : w;
  const on = (u, t, b) => { const r = 1 - (1 - t) ** 1.45, wide = (0.24 + 0.76 * sin(min(1, t / 0.66) * PI * 0.5) ** 1.3) * (1 - 0.13 * max(0, t - 0.72) / 0.28), e = abs(u), ruff = e ** 3 * (sin(t * 24 + s + u * 2) * 0.035 + sin(t * 11 + s * 2) * 0.03) * w, step = ((t * 11 + 0.5 * sin(u * 4 + s)) % 1) * 0.02 * w * t, x = reach * r ** 1.28 + W * 0.5 * wide * u * (1 + 0.045 * sin(t * 17 + s + u * 3)), z = bow * (-3.6 * r * (1 - r) * 0.8 + 0.42 * (u * u - 0.3)) + (bright ? 0.012 : 0.034) * w * cos(u * 25) * t ** 0.7 * (1 - 0.4 * b) + ruff + (b ? -b * w * (0.09 + 0.13 * (1 - u * u) * (1 - r)) - step : step * 0.35); return P(x, y + h * (r * (1 - 0.2 * e ** 3.2 * t * t) + 0.018 * t * sin(u * 8 + s)), z); };
  const net = (b) => Array.from({ length: I + 1 }, (_, i) => Array.from({ length: J + 1 }, (_, j) => on((j / J) * 2 - 1, i / I, b))); skins(k, net(0), net(1), bright);
  if (k.layer !== 'surrounds' && h > 5) growth(k, on, s, min(1.9, h / 5.2));
  if (k.layer !== 'surrounds') for (let i = 0; i < 16; i++) { const u = pick(i, s) * 1.9 - 0.95, t = 0.04 + 0.5 * pick(s, i) ** 2, q = on(u, t, 1), r = w * (0.02 + 0.035 * pick(i, 3)); k.lump(q, [r, r, r], i, Ch(i % 3 ? 'pale' : 'sand'), { detail: 1, rough: 0.15 }); } };
WORKS.dish = (k, p, a, w, d, h, bright = false) => { const P = place(k, p, a), J = 72, R = 12, s = p[0], net = (b) => Array.from({ length: R + 1 }, (_, i) => Array.from({ length: J }, (_, j) => { const t = (j / J) * TAU, r = 0.02 + 0.98 * (i / R), f = cos(t * 13), l = r * (0.95 + 0.05 * f * r + 0.03 * sin(t * 3 + s)); return P(w * 0.5 * l * cos(t), h * (0.44 + 0.46 * r * r * r + 0.07 * r * r * f - b * (0.36 - 0.24 * r * r) + (b ? 0.03 * ((r * 6) % 1) : 0)), d * 0.5 * l * sin(t)); })); skins(k, net(0), net(1), bright, true); k.lump(P(0, 0, 0), [min(w, d) * 0.26, 0.4 * h, min(w, d) * 0.24], s, Ch('sand'), { detail: 3, base: -0.3 }); };
WORKS.barnacles = (k, p, a, s, y = 0) => { const P = place(k, p, a); for (let i = 0; i < 9; i++) { const t = pick(i, p[0]) * TAU, d = 0.5 * s * pick(p[1], i), r = s * (0.1 + 0.16 * pick(i, s)), q = P(cos(t) * d, y - 0.12 * r, sin(t) * d); k.lathe([q[0], q[2]], q[1] - k.y, [[r, 0], [r * 0.82, r * 0.55], [r * 0.6, r * 1.05], [r * 0.46, r * 1.1], [r * 0.38, r * 0.8], [0, r * 0.7]], Ch(i % 3 ? 'chalk' : 'sand'), { n: 9, flute: 0.14, lobes: 9, tone: (f) => 0.55 + 0.5 * f }); } };
// Antler coral. Every arm divides, and ends in a pale blunt tip
WORKS.coral = (k, p, a, s = 1) => { const P = place(k, p, a), seed = p[0] * 0.37 + p[1], c = [[1, 0.9, 0.8], [1, 0.76, 0.68], [1, 0.97, 0.9]][floor(pick(seed) * 3)], n = k.layer === 'surrounds' ? 4 : 6; k.lump(P(0, 0, 0), [1.8 * s, 0.75 * s, 1.15 * s], seed, Ch('sand'), { detail: 4, a, rough: 0.12, base: -0.25 });
  const grow = (o, d, l, r, depth, e) => { const b = unit(add(add(d, [pick(e, seed) - 0.5, 0.35, pick(seed, e) - 0.5], 0.5), [0, 1, 0], 0.12)), m = add(o, d, l * 0.5), z = add(m, b, l * 0.55), last = !depth; k.tube(curve([o, m, z], 3), (t) => r * (1 - 0.34 * t) * (last && t > 0.85 ? 0.75 : 1) * (1 + 0.09 * sin(t * 19 + e)), ['chalk', c], { n, tone: (t) => (last ? 0.85 + 0.45 * t : 0.7 + (2 - depth) * 0.16 + 0.15 * t) }); if (last) return; const t0 = pick(e, 4, seed) * TAU; for (let i = 0; i < 2 + (pick(e, 9, seed) < 0.45 ? 1 : 0); i++) { const t = t0 + (i * TAU) / 2.6, f = depth > 1 ? 0.62 : 0.75; grow(z, unit(add(b, [cos(t) * f, 0.1, sin(t) * f])), l * (0.62 + 0.2 * pick(i, e)), r * 0.62, depth - 1, e * 3.1 + i + 1); } };
  for (let i = 0; i < 6; i++) { const t = (i / 6) * TAU + seed, f = i ? 0.62 : 0.06; grow(P(cos(t) * 0.55 * s * f, 0.32 * s, sin(t) * 0.4 * s * f), unit([cos(t + a) * f, 0.95, sin(t + a) * f]), (i ? 1.25 : 1.7) * s * (0.8 + 0.4 * pick(i, seed)), 0.19 * s, 2, i + 2); } WORKS.barnacles(k, at(p, a, -0.5 * s, 0.4 * s), a, 1.3 * s, 0.4 * s); };
// The shore breaks along its beds, and the tide has cut under it
WORKS.ledge = (k, p, a, w, h, d = 3.6) => {
  const n = max(1, Math.round(w / 5.5)), s = p[0] * .31 + p[1];
  const fit = k.layer === 'structure' && h > .46 ? fitStone(p, a, w, d) : undefined;
  for (let i = 0; i < n; i++) {
    const u = ((i + .5) / n - .5) * w * .86, H = h * (.82 + .22 * pick(i, s)), r = (w / n) * .62;
    const e = at(p, a, u, (pick(s, i) - .5) * d * .16);
    k.lump(k.v(e, 0), [r, H * 1.18, d * .5], s + i, Ch('pale'),
      { detail: 7, a: a + .3 * (pick(i, s, 2) - .5), flat: .8, rough: .075, base: -.22, fit });
    if (H > 1) {
      const g = at(e, a, r * .2, -d * .1);
      k.lump(k.v(g, 0), [r * .86, H * .72, d * .56], s + i + 7, Ch('sand'),
        { detail: 6, a: a - .2, flat: .7, rough: .09, base: -.3, fit });
    }
  }
  for (let i = 0; i < n * 4; i++) {
    const t = pick(i, s) * TAU, q = at(p, a, cos(t) * w * .52, sin(t) * d * .6), r = .14 + .3 * pick(s, i, 3);
    k.lump(k.v(q, 0), [r * 1.3, r * .7, r], i, Ch('pale'), { detail: 2, a: t });
  }
  if (w > 9) WORKS.barnacles(k, at(p, a, .29 * w, .16 * d), a, 1.6, h * .94);
};
void PI;
