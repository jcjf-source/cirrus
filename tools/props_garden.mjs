// The Garden of Eclipses: one plant, two suns. After concept-art/realms/11_garden_of_eclipses, options a and c
import { PI, TAU, add, cos, cross, curve, max, min, mix, rng, sin, sub, unit } from './propkit.mjs';
import { Lump, both, plate, ring, hoop, socket, times } from './propkit2.mjs';

// A petal or a leaf, from its foot at the origin along +y, its face to +z. bend(t): how far it has come forward; wide(t): half its width; cup: how much its edges rise; s: how far wind takes its tip
function blade(g, key, L, wide, bend, { cup = 0.25, rows = 8, cols = 4, s = 0.3, c = 1, twist = 0, wavy = 0 } = {}) {
  const at = (i, j) => { const t = i / rows, u = (j / cols) * 2 - 1, w = wide(t), a = twist * t, x = u * w, z = cup * w * u * u + wavy * w * sin(t * 11 + u * 2) * Math.abs(u); const [y, f] = bend(t); return [x * cos(a) - z * sin(a), y * L, f * L + z * cos(a) + x * sin(a)]; },
    Q = times(rows + 1, (i) => times(cols + 1, (j) => { const e = 1e-3, p = at(i, j), n = unit(cross(sub(at(i, min(cols, j + e * 40)), at(i, max(0, j - e * 40))), sub(at(min(rows, i + e * 40), j), at(max(0, i - e * 40), j)))); return g.v(p, n.every(Number.isFinite) && Math.hypot(...n) > 0.5 ? n : [0, 0, 1], g.uv(key, j / cols, 1 - i / rows), { c: typeof c === 'function' ? c(i / rows) : c, s: s ? 0.02 + s * (i / rows) ** 1.5 : 0, thin: 1 }); }));
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { g.tri(Q[i][j], Q[i][j + 1], Q[i + 1][j + 1]); g.tri(Q[i][j], Q[i + 1][j + 1], Q[i + 1][j]); }
}
const lance = (w, at = 0.45) => (t) => w * max(0.02, t < at ? mix(0.34, 1, sin((t / at) * PI / 2)) : cos(((t - at) / (1 - at)) * PI / 2) ** 0.8);
// n of them round +z. lay: how flat they lie (0 straight ahead, PI/2 flat); L, w(k): how long, how wide
function whorl(g, n, key, r, L, w, lay, bend, o = {}) { const R = g.R; for (let k = 0; k < n; k++) { const a = ((k + (o.off ?? 0)) / n) * TAU + R(-0.05, 0.05), q = R(0.92, 1.08); g.at({ r: [0, 0, a] }, () => g.at({ p: [0, r, o.z ?? 0], r: [PI / 2 - lay + R(-0.07, 0.07), 0, 0] }, () => blade(g, key, L * q, lance(w * R(0.93, 1.07), o.fat), bend, { ...o, c: (o.c ?? 1) * R(0.94, 1.05), twist: R(-0.14, 0.14) }))); } }
const dome = (g, key, r, h, z, n = 24, rows = 5, c = 1) => { const Q = times(rows + 1, (i) => times(n, (k) => { const t = i / rows, a = (k / n) * TAU, x = sin(a) * t, y = cos(a) * t; return g.v([x * r, y * r, z + h * (1 - t * t)], unit([x * h * 2, y * h * 2, r]), g.uv(key, 0.5 + x * 0.495, 0.5 - y * 0.495), { c }); })); for (let i = 0; i < rows; i++) for (let k = 0; k < n; k++) { const q = (k + 1) % n; if (i) g.tri(Q[i][k], Q[i][q], Q[i + 1][q]); g.tri(Q[i][k], Q[i + 1][q], Q[i + 1][k]); } };

const SUN = [-0.82, 3.02, 0.3], MOON = [0.86, 2.2, 0.62];
export const GARDEN = [(make) => {
  make('garden', 'gardenTwinSun', (g) => {
    // the ring it was planted in. It has outgrown that: one stone is out, another is on its way
    for (let i = 0; i < 9; i++) { const a = ((i + 0.5) / 9) * TAU, w = 0.43, out = i === 0 ? 0.16 : 0; if (i === 7) continue; g.at({ r: [0, a, 0] }, () => g.at({ p: [0, out ? 0.02 : 0, out], r: [out ? 0.12 : 0, 0, 0] }, () => { const P = (r, d) => [sin(d) * r, cos(d) * r]; const arc = [...times(5, (k) => P(1.32, mix(w, -w, k / 4) * 0.79)), ...times(5, (k) => P(0.98, mix(-w, w, k / 4) * 0.79))]; g.at({ r: [PI / 2, 0, 0] }, () => { plate(g, arc, -0.4, 0, { tile: 'marble', T: 1.4, bevel: 0.035 }); plate(g, arc.map(([x, y]) => [x * 1.02, 1.15 + (y - 1.15) * 1.22]), -0.5, -0.4, { tile: 'marble', T: 1.4, bevel: 0.03, c: 1.06 }); }); g.tube(times(7, (k) => { const [x, z] = P(1.335, mix(-w, w, k / 6) * 0.76); return [x, 0.3, z]; }), 0.024, { n: 4, tile: 'gold' }); })); }
    g.at({ p: [-1.34, 0.17, 1.05], r: [0.5, -0.7, 0.24] }, () => plate(g, [[-0.42, -0.16], [0.4, -0.16], [0.34, 0.16], [-0.3, 0.17]], -0.2, 0.2, { tile: 'marble', T: 1.4, bevel: 0.04 }));
    const S = new Lump(1301); S.blob([0, 0.2, 0], [1.08, 0.3, 1.08], 0.1).blob([0.2, 0.42, -0.1], [0.55, 0.2, 0.5], 0.14).blob([-0.95, 0.12, 0.75], [0.5, 0.14, 0.42], 0.1); S.warp = (x, y, z) => 0.022 * sin(x * 9 + z * 4) * cos(z * 11 - x * 3); S.cut([0, 0, 0], [0, -1, 0]).cast(g, { cell: 0.06, tris: 700, tile: 'soil', T: 1, look: (p, n) => 0.8 + 0.35 * n[1] });
    // silver roots, over the stones and down
    const R = rng(1303); for (let i = 0; i < 8; i++) { const a = i * 0.79 + R(-0.2, 0.2), l = R(1.42, 1.72), b = a + R(-0.4, 0.4), P = (r, y, q) => [sin(q) * r, y, cos(q) * r]; g.tube(curve([P(0.1, 0.95, a), P(0.34, 0.66, a), P(0.7, 0.54, mix(a, b, 0.4)), P(1.12, 0.56, mix(a, b, 0.7)), P(1.38, 0.36, b), P(l, 0.05, b + 0.08), P(l + 0.22, 0.03, b + 0.25)], 3), (t) => mix(0.13, 0.022, t ** 0.8), { n: 6, tile: 'bark', T: 1.2, laps: 2 }); if (i % 2) g.tube(curve([P(0.7, 0.55, mix(a, b, 0.4)), P(0.95, 0.52, a - 0.25), P(1.2, 0.53, a - 0.36), P(1.4, 0.22, a - 0.4), P(1.44, 0.03, a - 0.42)], 3), (t) => mix(0.06, 0.014, t), { n: 5, tile: 'bark', T: 1 }); }
    // The stem: two that wind round each other as far as they agree
    const wind = (o) => (y) => { const t = (y - 0.35) / 1.5, a = o + t * 5.4, r = 0.13 * (1 - 0.15 * t); return [sin(a) * r + 0.05 * sin(y * 2), y, cos(a) * r]; }, one = wind(0), two = wind(PI), rise = (f) => times(9, (i) => f(0.35 + (i * 1.45) / 8));
    const neck = (head, d) => add(head, d, -0.24), a = curve([...rise(one), [-0.42, 2.22, -0.1], [-0.86, 2.62, -0.16], neck(SUN, unit([-0.18, 0.62, 0.76]))], 3), b = curve([...rise(two), [0.5, 2.0, 0.0], [0.86, 2.02, 0.2], neck(MOON, unit([0.2, 0.5, 0.84]))], 3);
    g.tube(a, (t) => mix(0.155, 0.085, t), { n: 8, tile: 'stem', T: 1.1 }).tube(b, (t) => mix(0.15, 0.08, t), { n: 8, tile: 'stem', T: 1.1, c: [1, 0.9, 1.2] });
    // a thread of gold between them, and where they part a ring of it
    g.tube(times(40, (i) => { const y = 0.5 + (i / 39) * 1.25, p = wind(PI / 2)(y), k = 1.15; return [p[0] * k, y, p[2] * k]; }), 0.022, { n: 4, tile: 'gold' }); ring(g, hoop(0.24, 1.84, 18), 0.035, { n: 5, tile: 'gold' });
    // leaves: broad ones at the foot, a few up the stem
    const fall = (k) => (t) => [sin(min(1.25, t * 1.25) * PI / 2) * (1 - 0.32 * k * t * t), 0.72 * t ** 1.7 * k];
    for (let i = 0; i < 10; i++) { const q = i * 2.39996 + 0.3, big = i < 7; g.at({ p: [sin(q) * 0.3, big ? 0.5 : 0.55, cos(q) * 0.3], r: [0, q, 0] }, () => g.at({ r: [0.72 + g.R(-0.12, 0.14), 0, 0] }, () => blade(g, 'leaf', big ? g.R(1.15, 1.4) : 0.85, lance(big ? 0.29 : 0.2, 0.42), (t) => [t * (1 - 0.18 * t), 0.75 * t * t], { cup: 0.55, s: 0.12, c: g.R(0.86, 1.12), wavy: 0.12, rows: 9 }))); }
    for (const [line, i, q, L] of [[a, 28, -1.9, 0.75], [b, 29, 1.4, 0.7], [a, 17, 2.6, 0.6], [b, 15, -0.5, 0.62]]) g.at({ p: line[i], r: [0, q, 0] }, () => g.at({ r: [0.95, 0, 0] }, () => blade(g, 'leaf', L, lance(0.17, 0.4), fall(0.8), { cup: 0.5, s: 0.15, c: 1.05 })));
    // one bud each, still shut
    for (const [P, key, q] of [[[a[27], [-1.2, 2.3, -0.3], [-1.62, 2.42, -0.2], [-1.8, 2.72, -0.05]], 'sunpetal', 0.1], [[b[27], [0.92, 2.3, -0.22], [1.24, 2.66, -0.32], [1.34, 2.98, -0.28]], 'moonpetal', -0.2]]) { const c = curve(P, 4); g.tube(c, (t) => mix(0.05, 0.03, t), { n: 5, tile: 'stem' }); g.at({ p: c.at(-1), r: [q, 0, q] }, () => { for (let k = 0; k < 6; k++) g.at({ r: [0, (k / 6) * TAU, 0] }, () => blade(g, key, 0.46, lance(0.11, 0.4), (t) => [t, 0.16 * sin(t * PI) + 0.02], { cup: -0.5, s: 0.14, rows: 5, cols: 2 })); for (let k = 0; k < 3; k++) g.at({ r: [0, (k / 3) * TAU, 0] }, () => blade(g, 'leaf', 0.22, lance(0.09, 0.4), (t) => [t, 0.36 * sin(t * 2)], { cup: -0.4, s: 0.08, rows: 3, cols: 2 })); }); }
    // and a tendril, looking for something
    for (const [p, d] of [[a[32], -1], [b[25], 1]]) g.tube(times(26, (i) => { const t = i / 25, q = t * t * 13, r = 0.2 * (1 - t) * t * 2.4; return add(p, [d * (0.62 * t + cos(q) * r - r * 0.4), 0.1 * t + sin(q) * r - 0.34 * t * t, 0.16 * t]); }), (t) => mix(0.024, 0.009, t), { n: 4, tile: 'stem', c: 1.5 });
    socket(g, 'pollen', [-0.4, 1.9, 0.3]);
  }, { origin: 'base', reach: 0.6, deep: 0.45 });
  // The heads look forward and up, so that whoever looks down sees their faces. Each turns on its neck
  const face = (g, tilt, side, work) => g.at({ r: [0, side, 0] }, () => g.at({ r: [-tilt, 0, 0] }, () => work(g)));
  const sepals = (g, n, L) => { g.at({ r: [PI / 2, 0, 0] }, () => g.lathe([[0.06, -0.3], [0.09, -0.22], [0.24, -0.1], [0.34, 0.02], [0.3, 0.04]], { n: 14, tile: 'stem', T: 0.8 })); whorl(g, n, 'leaf', 0.24, L, 0.12, 1.75, (t) => [t, -0.1 * t * t], { cup: 0.4, s: 0.1, z: -0.02, rows: 4, cols: 2 }); };
  make('garden', 'gardenTwinSun', (g) => face(g, 0.66, -0.2, () => {
    sepals(g, 9, 0.56);
    whorl(g, 14, 'sunpetal', 0.34, 0.86, 0.165, 1.5, (t) => [t, 0.05 * sin(t * 4) - 0.14 * t * t], { cup: 0.55, s: 0.2, z: 0.0, c: 0.9, wavy: 0.1 }); whorl(g, 14, 'sunpetal', 0.33, 0.72, 0.15, 1.28, (t) => [t, 0.09 * sin(t * 3)], { cup: 0.6, s: 0.18, z: 0.04, off: 0.5, c: 1.02 }); whorl(g, 12, 'sunpetal', 0.35, 0.36, 0.085, 0.95, (t) => [t, -0.12 * t], { cup: 0.6, s: 0.12, z: 0.08, c: 1.08, rows: 5, cols: 2 });
    dome(g, 'seeds', 0.42, 0.15, 0.05, 28, 5, 1.1); ring(g, hoop(0.42, 0.06, 28, 'z'), 0.03, { n: 5, tile: 'gold' });
    socket(g, 'sun', [0, 0, 0.22], { radius: 0.42 });
  }), { part: 'sun', at: SUN, axis: [0, 1, 0], range: [-0.45, 0.45], ground: false, reach: 0.3, deep: 0.3 });
  make('garden', 'gardenTwinSun', (g) => face(g, 0.58, 0.26, () => {
    sepals(g, 6, 0.42);
    // a lily's: six broad and six between, thrown back at the tips
    whorl(g, 6, 'moonpetal', 0.24, 0.98, 0.29, 1.42, (t) => [t * (1 - 0.08 * t), 0.2 * sin(t * PI) - 0.24 * t ** 3], { cup: 0.42, s: 0.2, z: -0.01, fat: 0.52, c: 0.94, wavy: 0.1, rows: 10 }); whorl(g, 6, 'moonpetal', 0.24, 0.78, 0.24, 1.12, (t) => [t * (1 - 0.06 * t), 0.18 * sin(t * PI) - 0.2 * t ** 3], { cup: 0.45, s: 0.18, z: 0.03, off: 0.5, fat: 0.5, c: 1.06, wavy: 0.08 });
    // the moon is across it. All that gets out round the edge is a crown of gold threads
    dome(g, 'eclipse', 0.41, 0.07, 0.2, 32, 6, 1.2); g.at({ p: [0, 0, 0.21] }, () => { for (let k = 0; k < 20; k++) { const q = (k / 20) * TAU, l = k % 2 ? 0.5 : 0.62, P = (r, z) => [sin(q) * r, cos(q) * r, z]; g.tube([P(0.37, -0.03), P(0.42, 0.05), P(l - 0.03, 0.1), P(l, 0.17)], (t) => 0.014 - 0.006 * t, { n: 3, tile: 'gold' }); g.at({ p: P(l, 0.18) }, () => g.lathe([[0, -0.028], [0.027, 0], [0, 0.028]], { n: 5, tile: 'gold' })); } }); ring(g, hoop(0.41, 0.205, 32, 'z'), 0.02, { n: 5, tile: 'gold' });
    socket(g, 'eclipse', [0, 0, 0.29], { radius: 0.41 });
  }), { part: 'moon', at: MOON, axis: [0, 1, 0], range: [-0.45, 0.45], ground: false, reach: 0.3, deep: 0.3 });
}];
