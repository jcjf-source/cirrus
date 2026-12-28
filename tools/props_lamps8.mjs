// The Thousand Lamps, batch G: its skyline, after concept-art/realms/03_thousand_lamps/mockup_promenade_bold.jpg.
// The tower of candles, and the ruins, cranes and shrines that stand in the cloud on either side of the walk.
import { PI, TAU, abs, add, cos, curve, hypot, max, min, mix, sin } from './propkit.mjs';
import { Lump, RIB, SQUARE, socket, both, candle, chain, clamp, hoop, plate, pointed, ring, rise, round, sag, skin, sweep, times, voussoirs, waxed } from './propkit2.mjs';
import { BR, FE } from './props_lamps.mjs';
import { band, vigil } from './props_lamps7.mjs';

const { floor } = Math;
// How far each corner stands in candlelight, 0 to 1. The game makes the warm ones glow (js/night_stage.js), since no real lamp reaches them.
const warm = (g, k) => { for (let i = 0; i < g.p.length; i += 3) { const w = clamp(k(g.p[i], g.p[i + 1], g.p[i + 2])); g.c[i] *= 0.98 + 0.16 * w; g.c[i + 1] *= 0.93 - 0.05 * w; g.c[i + 2] *= 0.88 - 0.36 * w; } };
// Courses of cut stone, never quite one above the other. Each block takes a small quiet part of the painting, so that from the walk it reads as a wall and not as single stones.
// The blocks are large, and the mortar is only a shade darker than they are, or from afar the wall would turn to stripes.
const courses = (g, x, z, w, d, y0, y1, { h = 1.12, tile = 'worn', wild = 0.035, cuts = 2 } = {}) => {
  const n = max(1, Math.round((y1 - y0) / h)), at = times(n + 1, (i) => (i === 0 || i === n ? i : i + g.R(-0.13, 0.13)) / n).map((t) => mix(y0, y1, t));
  g.box([x, (y0 + y1) / 2, z], [w - 0.075, y1 - y0 - 0.02, d - 0.075], { tile, bevel: 0, T: 7, c: 0.56, skip: '+y-y' });
  for (let i = 0; i < n; i++) {
    const H = at[i + 1] - at[i], k = i % 2 ? max(1, cuts - 1) : cuts, W = w + g.R(-wild, wild), D = d + g.R(-wild, wild), J = [0, ...times(k - 1, (j) => (j + 1 + g.R(-0.14, 0.14) + (k > 1 && i % 4 === 2 ? 0.12 : 0)) / k), 1];
    for (let j = 0; j < k; j++) g.box([x - W / 2 + (W * (J[j] + J[j + 1])) / 2, (at[i] + at[i + 1]) / 2, z], [W * (J[j + 1] - J[j]) - (k > 1 ? 0.02 : 0), H - 0.022, D], { tile, bevel: 0.035, T: 7, c: g.R(0.87, 0.97) });
  }
};
// A cornice in two steps with a band of tarnished bronze under it. y is its top.
const cornice = (g, x, y, z, w, d, { cuts = 2, bronze = true } = {}) => {
  slab(g, [x, y - 0.11, z], [w + 0.62, 0.22, d + 0.62], { cuts }); slab(g, [x, y - 0.32, z], [w + 0.34, 0.2, d + 0.34], { cuts, tile: 'stone' });
  if (bronze) g.box([x, y - 0.56, z], [w + 0.13, 0.26, d + 0.13], { ...BR, T: 1.6, bevel: 0.03, c: 0.92, skip: '+y' }).box([x, y - 0.72, z], [w + 0.2, 0.07, d + 0.2], { ...BR, bevel: 0.02, c: 1.1 });
};
// Smoke has blackened what hangs over a flame, and oil what lies under the wax. k: 0 clean to 1 black
const grime = (g, k) => { for (let i = 0; i < g.p.length; i += 3) { const m = 1 - 0.74 * clamp(k([g.p[i], g.p[i + 1], g.p[i + 2]], [g.n[i], g.n[i + 1], g.n[i + 2]])); g.c[i] *= m; g.c[i + 1] *= m * 0.985; g.c[i + 2] *= m * 0.96; } };
const slab = (g, p, s, o = {}) => g.box(p, s, { tile: 'worn', bevel: 0.05, T: 5, ...o });

/* ---------- the tower of candles ---------- */
// One ledge winds up it from the ground to the crown, and everything stands on that. Built at a third of its size.
function tower(make) {
  make('lamps', 'lampTower', (g) => {
    const TURNS = 7.4, FOOT = 4, H = 17.6, top = TURNS + 1;
    // No two storeys are as high as each other, and none of them is quite round.
    const at = (u) => { const t = clamp(u / TURNS, 0, 1.25); return FOOT + H * (1.22 * t - 0.22 * t * t) + 0.3 * sin(u * 3.6 + 0.4) * clamp(u * 1.5) * clamp((TURNS - u) * 1.5); }, reach = (u) => mix(5.5, 1.16, clamp(u / TURNS, 0, 1.16) ** 0.74) * (1 + 0.045 * sin(u * TAU + 1.9) + 0.035 * sin(u * 10.7));
    const crown = at(TURNS) + 0.62, wall = (u) => reach(u + 1) - 0.06, q = (a, r, y) => [sin(a) * r, y, cos(a) * r], out = (p) => [p[0], 0, p[2]], N = 26;
    const under = (u) => min(crown, at(u + 1)), over = (u) => (u < 0 ? FOOT - 1.1 : at(u));
    const steps = times(floor((TURNS + 1) * N) + 1, (i) => i / N - 1);
    // Nobody ever sees the back of it, from the walk or the court, so nothing small is spent there.
    const behind = (u) => abs((((u % 1) + 1) % 1) - 0.5) > 0.33;
    // the drum, leaning in a little, and the ledge
    skin(g, 4, steps.length, (i, j) => { const u = steps[j], t = [0, 0.34, 0.72, 1][i]; return q(u * TAU, wall(u) + 0.05 * (1 - t), mix(over(u), under(u), t)); }, { tile: 'stone', T: 2.2, c: 0.92, out });
    const stoneTo = g.p.length, rim = steps.filter((u) => u >= 0);
    skin(g, 3, rim.length, (i, j) => { const u = rim[j], t = i / 2; return q(u * TAU, mix(wall(u) - 0.05, reach(u), t), at(u) + 0.05 * sin(t * PI) + 0.02 * sin(u * 61)); }, { tile: 'wax', T: 0.9, out: () => [0, 1, 0] });
    // wax over the edge of it, in tongues of every length
    // in two layers: a short thick fringe, and behind it threads that ran on much further, with the dark wall showing between them
    for (const [lo, hi, pow, w0, w1, g0, g1, back] of [[0.16, 0.95, 1.4, 0.08, 0.19, 0.0, 0.07, 0], [0.5, 2.3, 1.6, 0.045, 0.1, 0.09, 0.45, 0.05]]) {
      const cols = []; for (let u = 0; u < TURNS - 0.02; ) { const R = reach(u) * TAU, w = g.R(w0, w1) / R, gap = g.R(g0, g1) / R, l = mix(lo, hi, g.R() ** pow) * (0.75 + 0.5 * sin(u * 8.3) ** 2), v = back ? 0.06 : g.R(0.08, 0.17); cols.push([u, v, 0], [u + w * 0.45, l * 0.93, 1], [u + w * 1.2, l, 1], [u + w * 1.65, v * 1.1, 0]); u += w * 1.65 + gap; }
      skin(g, 4, cols.length, (i, j) => {
        const [u, l, drip] = cols[j], room = (under(u - 1) - over(u - 1)) * 0.84, t = [0, 0.12, 0.7, 1][i];
        return q(u * TAU, reach(u) - back + [0, 0.07, 0.05, 0.02][i] + (drip ? [0, 0.03, 0.02, 0.045][i] : -0.02), at(u) + 0.03 - min(l, room) * t);
      }, { tile: 'wax', T: 0.8, out, c: (i, j) => [1.1, 1.08, 0.98, 0.9][i] * (cols[j][2] ? 1.04 : 0.8) * (back ? 0.92 : 1) });
    }
    // Tall dark niches in the wall of it, each with a frame that stands well out, and a rib between one and the next
    const black = [], pace = (u) => 1.2 / (wall(u) * 1.45 + 0.2) / 2;
    for (let u = -0.95; u < TURNS - 0.2; u += pace(u)) {
      const y0 = over(u) + 0.12, h = min(2.0, (under(u) - y0) * 0.84), w = min(0.42, h * 0.3), R = wall(u) + 0.02; if (h < 0.5 || behind(u)) continue;
      g.at({ r: [0, u * TAU, 0] }, () => {
        const A = pointed(w, y0 + h - rise(w), 0.5), arc = times(9, (k) => A(k / 8)).map(([x, y]) => [x, y]), from = g.p.length;
        plate(g, [[-w, y0], ...arc, [w, y0]], R - 0.12, R + 0.02, { tile: 'soot', bevel: 0, T: 2, noBack: true, c: 0.6 }); black.push([from, g.p.length]);
        sweep(g, [[-w - 0.04, y0, R + 0.09], ...arc.map(([x, y]) => [x * 1.13, y + 0.04, R + 0.09]), [w + 0.04, y0, R + 0.09]], SQUARE(0.1, 0.22), { tile: 'worn', cap: false });
        if (h > 0.95) g.bar([0, y0, R + 0.05], [0, y0 + h - 0.12, R + 0.05], 0.045, { ...BR }).box([0, y0 + (h - rise(w)) * 0.92, R + 0.05], [w * 1.9, 0.05, 0.05], { ...BR, bevel: 0 });
      });
      const v = u + pace(u) / 2, y = over(v); g.at({ r: [0, v * TAU, 0] }, () => g.box([0, (y + under(v)) / 2, wall(v) + 0.08], [0.2, under(v) - y, 0.34], { tile: 'worn', c: 0.9, bevel: 0.03, skip: '-z+y-y' }).box([0, under(v) - 0.3, wall(v) + 0.12], [0.25, 0.14, 0.36], { ...BR, bevel: 0.025, skip: '-z' }));
    }
    // a gallery ring of bronze round every storey, and a rail at the edge of the ledge with the candles behind it
    const winding = (r, y, a, b, step = 1 / 40) => times(Math.round((b - a) / step) + 1, (i) => { const u = a + i * step; return q(u * TAU, r(u), y(u)); });
    g.tube(winding((u) => wall(u) + 0.13, (u) => under(u) - 0.13, -0.98, TURNS - 0.05), 0.065, { n: 5, ...BR, c: 1.15 }); g.tube(winding((u) => wall(u) + 0.09, (u) => under(u) - 0.3, -0.98, TURNS - 0.05), 0.035, { n: 4, ...BR });
    for (const [a, b] of [[0.05, 0.36], [0.5, 0.93], [1.08, 1.4], [1.52, 1.93], [2.02, 2.37], [2.5, 2.9], [3.04, 3.37], [3.55, 3.95], [4.1, 4.4], [4.55, 4.95], [5.06, 5.4], [5.55, 5.92], [6.06, 6.4], [6.56, 6.9]]) {
      g.tube(winding((u) => reach(u) + 0.01, (u) => at(u) + 0.36, a, b, 1 / 48), 0.028, { n: 4, ...BR, c: 1.25 });
      const n = Math.round((b - a) * reach(a) * TAU / 0.62); times(n + 1, (i) => { const u = mix(a, b, i / n); g.bar(q(u * TAU, reach(u) + 0.01, at(u) - 0.02), q(u * TAU, reach(u) + 0.01, at(u) + 0.44), 0.05, { ...BR }); });
    }
    // Where the ledge could hold no more, the wax of years has come down in curtains of thin strands, one behind the other, each set on its own small pool.
    const W = new Lump(907), hull = (a, y) => {
      let u = ((a / TAU) % 1 + 1) % 1 - 1; while (u + 1 < TURNS && at(u + 1) <= y) u++;
      const low = u < 0 ? FOOT - 0.4 : at(u), t = clamp((y - low) / (at(u + 1) - low)); return reach(u + 1) + ((u < 0 ? 5.7 : reach(u)) - reach(u + 1)) * (1 - t) ** 2.4;
    };
    // [turns round from the back, ledge it starts from, storeys it covers, how wide, strands]
    for (const [turn, tier, down, wide, n] of [[0.41, 3, 1.5, 0.8, 5], [0.6, 2, 1.3, 1.0, 6], [0.27, 1, 1.0, 0.95, 5], [0.53, 4, 1.0, 0.5, 4], [0.77, 3, 1.3, 0.75, 4], [0.72, 1, 0.9, 1.1, 6], [0.2, 3, 1.1, 0.6, 4], [0.47, 1, 0.8, 0.9, 5], [0.04, 2, 1.6, 0.9, 5], [0.37, 2, 0.8, 0.7, 4], [0.55, 0, 0.6, 1.3, 6], [0.44, 0, 0.6, 1.1, 5], [0.62, 4, 1.4, 0.7, 5], [0.36, 5, 1.6, 0.6, 5], [0.55, 5, 1.0, 0.6, 4], [0.7, 5, 1.3, 0.5, 4], [0.45, 6, 1.2, 0.45, 4], [0.1, 5, 1.4, 0.6, 4]]) {
      const u0 = tier + turn, a0 = turn * TAU, y0 = at(u0) + 0.1, y1 = at(max(0, u0 - down));
      for (let k = 0, N = Math.round(n * 1.25); k < N; k++) {
        const side = ((k + 0.5) / N - 0.5) * 2, x = side * wide * 0.55 + g.R(-0.08, 0.08), len = (y0 - y1) * mix(1, 0.4, abs(side) ** 1.6) * mix(0.4, 1.1, g.R()), thick = g.R(0.075, 0.17) * mix(1.15, 0.8, abs(side)), sway = g.R(-0.2, 0.2), m = max(4, Math.ceil(len / 0.42));
        W.run(times(m + 1, (i) => { const t = i / m, y = max(FOOT - 0.5, y0 - len * t), rad = hull(a0, y) - 0.02 + (k % 2) * 0.09; return q(a0 + (x * mix(0.8, 1.25, t) + sway * t * t) / rad, rad, y); }), (t) => thick * (t < 0.78 ? mix(1.05, 0.62, t / 0.78) : mix(0.62, 0.92, clamp((t - 0.78) / 0.14)) * (t > 0.95 ? 0.8 : 1)), 0.07);
        // where it stopped it stood long enough to make a ledge of its own
        if (k % 3 === 1 && len > 1) { const y = y0 - len * 0.55; W.blob(q(a0 + x / hull(a0, y), hull(a0, y) + 0.02, y), [0.26, 0.08, 0.2], 0.09); }
      }
      // the mound at its head, and the tall candles that fed it
      W.blob(q(a0, reach(u0) - 0.32, y0 - 0.02), [wide * 0.44, 0.2, wide * 0.3], 0.2);
      times(2, (k) => { const h = g.R(0.35, 1.05), b = a0 + ((k - 0.5) * wide * 0.5 + g.R(-0.1, 0.1)) / reach(u0); candle(g, q(b, reach(u0) - g.R(0.12, 0.5), y0 + 0.08), { r: g.R(0.11, 0.21), h, n: 7, runs: 2, lit: { size: 0.8 + 0.3 * h } }); });
    }
    // small bronze lanterns on hooks off the upper ledges
    for (const u of [2.44, 2.68, 3.3, 3.72, 4.34, 4.6, 5.28, 5.5, 5.72, 6.3, 6.56, 6.7]) g.at({ r: [0, u * TAU, 0] }, () => {
      const R = reach(u) + 0.34, y = at(u) - 0.3; g.tube(curve([[0, y + 0.36, R - 0.4], [0, y + 0.62, R - 0.2], [0, y + 0.56, R], [0, y + 0.32, R]], 3), 0.026, { n: 4, ...FE });
      g.at({ p: [0, y - 0.36, R] }, () => { g.lathe([[0.02, 0.72], [0.05, 0.64], [0.17, 0.5], [0.17, 0.46]].reverse(), { n: 7, ...BR, c: 1.2 }); g.lathe([[0.02, -0.06], [0.15, 0.0], [0.15, 0.06], [0, 0.06]], { n: 7, ...BR, c: 1.2 }); times(5, (k) => { const a = (k / 5) * TAU; g.bar([sin(a) * 0.14, 0.04, cos(a) * 0.14], [sin(a) * 0.14, 0.48, cos(a) * 0.14], 0.024, BR); }); });
      candle(g, [0, y - 0.3, R], { r: 0.06, h: 0.14, n: 5, runs: 0, lit: { size: 1.1 } });
    });
    // the two highest ledges carry candles as thick as columns, no two of a height
    for (const [u, r, h] of [[4.4, 0.19, 1.2], [4.63, 0.17, 0.8], [5.42, 0.2, 1.4], [5.53, 0.15, 0.85], [5.64, 0.22, 1.1], [5.9, 0.17, 1.6], [6.36, 0.2, 1.3], [6.52, 0.14, 0.75], [6.62, 0.21, 1.6], [6.85, 0.16, 1.0], [7.15, 0.15, 1.2]]) candle(g, q(u * TAU, reach(u) - r * 0.9, at(u) + 0.02), { r, h, n: 9, runs: 3, lit: { size: 1.35 } });
    const before = g.p.length; W.cast(g, { cell: 0.07, tris: 16500, T: 1.4, look: waxed(FOOT - 0.5, FOOT + 5, 0.2) });
    const after = g.p.length;
    // the crown, and what it all stands on
    g.lathe([[wall(TURNS - 0.4) + 0.02, crown - 0.62], [0.86, crown - 0.1], [0.98, crown], [0.98, crown + 0.08], [0, crown + 0.12]], { n: 16, tile: 'worn' });
    g.lathe([[6.75, 0], [6.35, 1.0], [6.1, 2.1], [6.25, 2.2], [6.25, 2.42], [5.9, 2.5], [5.8, FOOT - 0.4], [5.95, FOOT - 0.3], [5.95, FOOT - 0.06], [4.9, FOOT - 0.02]], { n: 24, tile: 'stone', T: 1.2 });
    times(12, (k) => g.at({ r: [0, (k / 12) * TAU + 0.2, 0] }, () => { plate(g, [[5.6, 0], [7.5, 0], [7.0, 1.1], [6.5, 2.2], [6.12, FOOT - 0.5], [5.6, FOOT - 0.5]], -0.2, 0.2, { tile: 'stone', T: 6, bevel: 0.04 }); }));
    // candles: many small ones along the ledge, a few as thick as a man
    for (let u = 0.02; u < TURNS - 0.02; ) {
      const R = reach(u), big = g.R() < 0.045, r = big ? g.R(0.14, 0.2) : g.R(0.055, 0.1), h = (big ? g.R(0.6, 1.15) : g.R(0.12, 0.5)) * mix(0.75, 1.35, clamp(0.5 + 0.35 * sin(u * 13.1))), rad = big ? R - 0.2 : mix(max(wall(u) + 0.1, R - 0.42), R - 0.07, g.R());
      const tuft = sin(u * 13.1) + 0.7 * sin(u * 5.3 + 2); if (!behind(u)) candle(g, q(u * TAU, rad, at(u) + 0.02), { r, h, n: big ? 7 : 5, runs: big ? 2 : 0, lit: g.R() < 0.86 ? { size: big ? 1.25 : 0.72 } : undefined });
      u += (big ? 0.5 : g.R(0.25, 0.6) * mix(1.7, 0.62, clamp(0.5 + 0.4 * tuft))) / (R * TAU);
    }
    for (const [a, r, h, w] of [[0, 0, 2.0, 0.27], [0.4, 0.58, 1.0, 0.16], [1.7, 0.62, 0.7, 0.14], [2.8, 0.6, 1.15, 0.16], [3.9, 0.64, 0.6, 0.13], [5.1, 0.58, 0.9, 0.15]]) candle(g, q(a, r, crown + 0.06), { r: w, h, n: 8, runs: 2, lit: { size: h > 1 ? 1.9 : 1.2 } });
    // The great flows keep their own light and shade, so that their folds can be read from the walk.
    let count = 0;
    warm(g, (x, y, z) => { const dark = black.some(([a, b]) => count >= a && count < b), flow = dark ? 0 : count >= before && count < after ? 0.55 : 1; count += 3; const a = (Math.atan2(x, z) / TAU + 1) % 1; let near = 9; for (let u = a; u <= top; u++) { const d = y - at(u); if (u <= TURNS) near = min(near, d >= -0.06 ? d / 1.5 : -d / 0.8); } return flow * (y > crown - 0.7 ? 0.9 : (count <= stoneTo ? 0.8 : 1) * max(count <= stoneTo ? 0.42 : 0.3, max(0, 1 - near) ** 1.2) * (y < FOOT - 0.6 ? 0.2 : 1)); });
    // and all of it has begun to lean
    const bend = (y) => { const t = max(0, (y - FOOT) / H); return [-0.7 * t ** 1.4 - 0.13 * sin(t * 5.2), 0.2 * sin(t * 3.4)]; };
    for (const at of [g.p, ...(g.sockets ?? []).map((o) => o.at)]) for (let i = 0; i < at.length; i += 3) { const [x, z] = bend(at[i + 1]); at[i] += x; at[i + 2] += z; }
  }, { reach: 0.6, deep: 0.42, rays: 24, origin: 'base' });
}

/* ---------- a wall of the old cloister, open to the sky ---------- */
const DECK = 12; // how much of it stands below the walk
function ruin(make) {
  make('lamps', 'lampRuin', (g) => {
    const S = DECK + 10.4, T = DECK + 14.6, half = 1.72, bay = 3.9, z = 0.46, P = 7.5;
    // two great piers down into the cloud
    both((s) => {
      const x = s * P;
      courses(g, x, 0, 3.3, 2.7, 0, 3.4, { h: 1.6 }); slab(g, [x, 3.5, 0], [3.4, 0.24, 2.8]); courses(g, x, 0, 2.95, 2.3, 3.6, DECK - 3, { h: 1.5 }); slab(g, [x, DECK - 2.9, 0], [3.15, 0.3, 2.5]);
      courses(g, x, 0, 2.7, 2.0, DECK - 2.75, DECK + 0.9); slab(g, [x, DECK + 0.98, 0], [2.86, 0.2, 2.16]); courses(g, x, 0, 2.3, 1.5, DECK + 1.08, S - 0.7, { h: 1.25 }); cornice(g, x, S + 0.05, 0, 2.3, 1.5); courses(g, x, 0, 2.2, 1.42, S + 0.05, T - 0.7, { h: 1.2 });
      for (const f of [1, -1]) { band(g, 'frieze', [x, DECK + 5.2, f * 0.785], [2.24, 0.42], { yaw: f > 0 ? 0 : PI }); g.at({ p: [x + s * 0.5, 0, 0] }, () => plate(g, [[-0.5, DECK - 2.7], [0.5, DECK - 2.7], [0.5, DECK + 7.7], [0, DECK + 8.8], [-0.5, DECK + 7.7]], f > 0 ? 0.7 : -1.06, f > 0 ? 1.06 : -0.7, { tile: 'worn', T: 6, bevel: 0.04 })); }
    });
    // the arch that carries the floor of it
    voussoirs(g, round(5.5, DECK - 6.7), 17, 0.62, -0.75, 0.75, { tile: 'stone', alt: 'worn', bevel: 0.05, gap: 0.03, wild: 0.04, T: 5 });
    both((s) => plate(g, [...times(9, (k) => { const a = PI / 2 - s * (k / 8) * PI / 2; return [cos(a) * 6.05, DECK - 6.7 + sin(a) * 6.05]; }), [s * 6.05, DECK - 0.6], [0, DECK - 0.6]], -0.6, 0.6, { tile: 'stone', T: 9, bevel: 0 }));
    slab(g, [0, DECK - 0.4, 0], [12.2, 0.44, 2.0], { cuts: 7 }); slab(g, [0, DECK - 0.08, 0], [12, 0.24, 1.7], { cuts: 6, tile: 'stone' });
    // three tall pointed arches on slender columns. The sky shows through them from anywhere on the walk
    const COL = [[0.52, 0], [0.52, 0.24], [0.42, 0.3], [0.46, 0.42], [0.35, 0.54], [0.33, 0.6], [0.32, 4.7], [0.39, 4.78], [0.39, 4.94], [0.32, 5.02], [0.29, 9.42], [0.37, 9.48], [0.37, 9.58], [0.31, 9.66], [0.41, 9.96], [0.58, 10.2]];
    for (const x of [-1.5, -0.5, 0.5, 1.5].map((k) => k * bay)) {
      g.at({ p: [x, DECK, 0] }, () => g.lathe(COL.map(([r, y]) => [abs(x) > 3 ? r * 0.92 : r, y]), { n: 10, tile: 'stone', T: 4 }));
      g.box([x, DECK + 10.32, 0], [1.14, 0.24, 1.14], { tile: 'worn', bevel: 0.05, T: 5 });
    }
    for (const c of [-bay, 0, bay]) {
      const A = pointed(half, S, 0.5, c); voussoirs(g, A, 12, 0.34, -z - 0.1, z + 0.1, { tile: 'worn', alt: 'stone', bevel: 0.035, gap: 0.02, wild: 0.03, T: 5 });
      sweep(g, times(15, (k) => { const [x, y, nx, ny] = A(k / 14); return [x + nx * 0.4, y + ny * 0.4, 0.62]; }), SQUARE(0.13, 0.16), { tile: 'worn', cap: false, up: [0, 0, 1] }); sweep(g, times(15, (k) => { const [x, y, nx, ny] = A(k / 14); return [x + nx * 0.05, y + ny * 0.05, 0.6]; }), SQUARE(0.07, 0.07), { ...BR, cap: false, up: [0, 0, 1] });
      both((s) => plate(g, [...times(7, (k) => { const t = s < 0 ? (k / 6) * 0.5 : 1 - (k / 6) * 0.5, [x, y, nx, ny] = A(t); return [x + nx * 0.2, y + ny * 0.2]; }), [c, S + 2.75], [c + s * bay / 2, S + 2.75], [c + s * bay / 2, S]], -z, z, { tile: 'worn', T: 8, bevel: 0, c: g.R(0.88, 0.96) }));
    }
    courses(g, 0, 0, 12.4, z * 2 + 0.02, S + 2.7, T - 0.7, { h: 0.95, cuts: 6 });
    // a blind gallery over them. Its far end has come down
    cornice(g, -0.2, T + 0.14, 0, 16.9, 1.34, { cuts: 7 }); times(24, (i) => g.box([-8.2 + i * 0.7, T - 0.42, 0], [0.2, 0.26, 1.72], { tile: 'worn', bevel: 0.03 }));
    for (let i = 0; i < 22; i++) {
      const x = -8.3 + i * 0.68; if (x > 5.2) break;
      g.box([x, T + 0.86, 0], [0.67, 1.46, 0.96], { tile: 'worn', bevel: 0.02, skip: '-y', T: 7, c: g.R(0.88, 0.95) });
      for (const f of [0, PI]) g.at({ p: [x, T + 0.3, 0], r: [0, f, 0] }, () => { const a = pointed(0.2, 0.74, 0.5); plate(g, [[-0.2, 0], ...times(5, (k) => a(k / 4).slice(0, 2)), [0.2, 0]], 0.42, 0.487, { tile: 'soot', bevel: 0, noBack: true, c: 1.2 }); });
    }
    slab(g, [-1.8, T + 1.72, 0], [13.7, 0.3, 1.44], { cuts: 5 }); g.box([-1.8, T + 1.53, 0], [13.6, 0.1, 1.08], { ...BR, bevel: 0.02 });
    for (const [x, y, w, h, r] of [[-8.0, 2.2, 1.3, 0.62, 0.03], [-6.8, 2.12, 0.9, 0.46, -0.05], [-8.2, 2.75, 0.8, 0.5, 0.06], [5.8, 0.62, 1.05, 0.92, 0.02], [6.8, 0.5, 0.9, 0.66, -0.04], [7.8, 0.42, 0.9, 0.5, 0.09], [6.0, 1.34, 0.74, 0.5, -0.1], [2.0, 2.06, 0.8, 0.4, 0.08], [3.9, 2.04, 1.0, 0.36, -0.03]]) g.at({ p: [x, T + y, 0], r: [0, r * 3, r] }, () => slab(g, [0, 0, 0], [w, h, 1.06], { tile: g.R() < 0.5 ? 'stone' : 'worn' }));
    // old hoists: chains hang in two of the arches
    for (const [x, l] of [[-bay, 5.2], [0.15, 6.8]]) chain(g, [[x, S + 2.1, 0], [x + 0.05, S + 2.1 - l, 0]], { L: 0.38, r: 0.036 });
    // votives on the sill, on the side of the walk
    const L = new Lump(811), row = []; for (const [x, r, h, lit] of [[-5.3, 0.1, 0.5, 1], [-5.0, 0.08, 0.28, 1], [-3.3, 0.09, 0.44, 1], [-3.05, 0.07, 0.2, 0], [-1.0, 0.08, 0.34, 1], [0.8, 0.1, 0.56, 1], [1.06, 0.08, 0.3, 1], [2.9, 0.09, 0.3, 1], [3.16, 0.07, 0.48, 1], [4.8, 0.1, 0.4, 1], [5.1, 0.08, 0.24, 0]]) row.push([x, DECK + 0.04, 0.64, r, h, lit, 0.24, g.R(0.5, 1.4)]);
    vigil(g, L, row); L.cast(g, { cell: 0.075, tris: 1000, look: waxed(DECK - 1.6, DECK + 0.4, 0.15) });
    // black under the crowns of the arches and up the wall over them, and oily under the sill
    grime(g, ([x, y, zz], n) => {
      const c = [-bay, 0, bay].reduce((a, b) => (abs(x - b) < abs(x - a) ? b : a)), over = abs(x) < 5.9 ? clamp(1 - abs(x - c) / 1.9) * clamp((y - S - 0.6) / 1.3) * clamp((S + 4.0 - y) / 1.9) : 0;
      const under = n[1] < -0.25 && y > S ? 0.8 : 0, oil = zz > 0.3 && abs(x) < 6 ? clamp(1 - (DECK - y) / 1.9) * (y < DECK + 0.02 ? 0.6 : 0) : 0, foot = y > DECK && abs(x) > 6 ? 0.45 * clamp(1 - (y - DECK - 1) / 1.6) : 0;
      return max(over * 0.85, under, oil, foot, y < DECK - 3 ? 0.25 : 0);
    });
    warm(g, (x, y, zz) => (abs(x) < 8.8 ? clamp(1 - abs(y - DECK - 0.2) / (y > DECK ? 3.4 : 2.2)) ** 1.8 * (zz > -0.4 ? 0.8 : 0.3) : 0));
  }, { reach: 1.5, deep: 0.5, rays: 28, origin: 'base' });
}

/* ---------- a buttress of the tower, broken off over the cloud ---------- */
// The high end, at -x, runs into the drum. Half an arch comes down from there to a pier.
function flyer(make) {
  make('lamps', 'lampFlyer', (g) => {
    const R = 9.2, Y = 6, x0 = 4.2, arc = (t) => { const a = t * PI / 2; return [x0 - R + cos(a) * R, Y + sin(a) * R * 0.86, cos(a), sin(a)]; };
    courses(g, 6.2, 0, 4.4, 3.6, 0, 5.4, { h: 1.6, cuts: 3 }); slab(g, [6.2, 5.5, 0], [4.7, 0.3, 3.9], { cuts: 2 }); courses(g, 6.2, 0, 3.9, 3.1, 5.65, 13.0, { h: 1.4, cuts: 3 }); cornice(g, 6.2, 13.65, 0, 3.9, 3.1);
    for (const [x, y, w, h, r] of [[5.0, 14.1, 1.4, 0.96, 0.02], [6.5, 13.95, 1.2, 0.66, -0.04], [7.6, 14.2, 1.1, 1.14, 0.03], [5.1, 15.0, 1.1, 0.8, -0.05], [7.5, 15.1, 0.8, 0.6, 0.08]]) g.at({ p: [x, y, 0], r: [0, r * 3, r] }, () => slab(g, [0, 0, 0], [w, h, 2.7], { tile: 'stone' }));
    both((f) => plate(g, [[5.6, 6], [6.8, 6], [6.8, 10.6], [6.2, 11.7], [5.6, 10.6]], f > 0 ? 1.5 : -2, f > 0 ? 2 : -1.5, { tile: 'worn', T: 6, bevel: 0.05 }));
    voussoirs(g, arc, 13, 0.7, -0.95, 0.95, { tile: 'worn', alt: 'stone', bevel: 0.05, gap: 0.03, wild: 0.05, T: 5 });
    const top = (x) => mix(12.1, 15.6, clamp((x0 + 0.4 - x) / R)), line = times(9, (k) => { const [x, y, a, b] = arc(k / 8); return [x + a * 0.55, y + b * 0.55]; });
    plate(g, [...line, [x0 - R, top(x0 - R)], [x0 + 0.6, top(x0 + 0.6)]], -0.7, 0.7, { tile: 'worn', T: 9, bevel: 0 });
    // the coping, in steps, with candles all the way up
    times(9, (k) => { const x = x0 - (k + 0.4) * (R / 9), y = top(x) + 0.12; slab(g, [x, y, 0], [R / 9 + 0.05, 0.46, 1.9], { tile: k % 2 ? 'stone' : 'worn' }); for (let q = 0; q < 2; q++) { const h = g.R(0.3, 1.0); candle(g, [x + g.R(-0.4, 0.4), y + 0.22, 0.2 + g.R(-0.2, 0.55)], { r: g.R(0.09, 0.15), h, n: 5, runs: 0, lit: g.R() < 0.85 ? { size: 1 } : undefined }); } });
    warm(g, (x, y) => (x < x0 + 1 ? clamp(1 - abs(y - top(x) - 0.3) / 2.6) ** 1.6 * 0.9 : 0));
  }, { reach: 1.2, deep: 0.5, rays: 24, origin: 'base' });
}

/* ---------- iron ---------- */
function crane(make) {
  make('lamps', 'lampCrane', (g) => {
    const D = { ...FE, c: 0.95 }, A = [0.5, 1.1], B = [8.4, 6.6], up = (t, k) => [mix(A[0], B[0], t) - 0.57 * k, mix(A[1], B[1], t) + 0.82 * k], deep = (t) => mix(0.95, 0.24, t), wide = (t) => mix(0.5, 0.16, t);
    slab(g, [0, 0.16, 0], [2.1, 0.32, 1.7], { tile: 'iron' }); g.lathe([[0.62, 0.3], [0.62, 0.52], [0.5, 0.6], [0.5, 0.86]], { n: 12, tile: 'iron' }); g.box([-0.2, 1.06, 0], [1.9, 0.4, 1.24], { tile: 'wood', bevel: 0.04 }); g.box([-1.1, 1.5, 0], [0.74, 0.8, 1.1], { tile: 'iron', bevel: 0.05 });
    both((s) => {
      const low = (t) => [...up(t, 0), s * wide(t)], high = (t) => [...up(t, deep(t)), s * wide(t) * 0.8];
      g.bar(low(0), low(1), 0.17, D); g.bar(high(0), high(1), 0.13, D);
      times(9, (i) => { const a = i / 9, b = (i + 1) / 9; g.bar(i % 2 ? low(a) : high(a), i % 2 ? high(b) : low(b), 0.075, D); g.bar(low(b), high(b), 0.06, D); });
      g.bar([-0.9, 1.2, s * 0.5], [-0.5, 4.3, s * 0.12], 0.14, D); g.bar([0.6, 1.2, s * 0.5], [-0.5, 4.3, s * 0.12], 0.12, D);
      g.bar([-0.5, 4.25, s * 0.1], high(0.93), 0.045, D); g.bar([-0.5, 4.25, s * 0.1], high(0.5), 0.04, D);
    });
    times(5, (i) => { const t = (i + 0.5) / 5; g.bar([...up(t, 0), -wide(t)], [...up(t, 0), wide(t)], 0.06, D); });
    for (const [x, y, r] of [[-0.5, 4.32, 0.24], [B[0] + 0.05, B[1] + 0.1, 0.36], [-1.1, 1.95, 0.32]]) g.at({ p: [x, y, -0.09], r: [PI / 2, 0, 0] }, () => g.lathe([[r, 0], [r, 0.03], [r * 0.8, 0.07], [r * 0.8, 0.11], [r, 0.15], [r, 0.18]], { n: 12, tile: 'iron' }));
    const tip = [B[0] + 0.38, B[1] + 0.05, 0], hang = 3.9; both((s) => g.bar(add(tip, [0, 0, s * 0.05]), add(tip, [0, -hang, s * 0.05]), 0.035, D));
    g.box(add(tip, [0, -hang - 0.24, 0]), [0.36, 0.5, 0.26], { tile: 'iron', bevel: 0.05 }); g.tube(curve([[0, -0.48], [0.02, -0.74], [0.2, -0.9], [0.26, -1.1], [0.08, -1.26], [-0.14, -1.16], [-0.16, -1.0]].map(([x, y]) => add(tip, [x, y - hang, 0])), 3), (t) => mix(0.065, 0.03, t), { n: 5, tile: 'iron' });
  }, { reach: 0.6, deep: 0.35, origin: 'base' });
}
// An arm off a wall. What hangs from it has its top at [4.2, 0, 0]
function arm(make) {
  make('lamps', 'lampArm', (g) => {
    g.box([0.1, 2.35, 0], [0.2, 2.5, 0.5], { ...FE, bevel: 0.04 }); g.box([2.3, 3.36, 0], [4.7, 0.3, 0.28], { ...FE, bevel: 0.04 }); g.box([4.3, 3.36, 0], [0.62, 0.5, 0.46], { ...FE, bevel: 0.05 }); both((s) => g.box([2.2, 3.36, s * 0.16], [4.2, 0.1, 0.05], { ...BR, bevel: 0.015 }));
    sweep(g, curve([[0.16, 1.2, 0], [0.62, 1.42, 0], [1.24, 2.0, 0], [1.96, 2.74, 0], [2.96, 3.2, 0]], 5), SQUARE(0.17, 0.2), { ...FE, up: [0, 0, 1] });
    ring(g, hoop(0.46, 0, 18, 'z').map((p) => add(p, [0.78, 2.66, 0])), 0.05, { n: 4, ...FE }); ring(g, hoop(0.24, 0, 14, 'z').map((p) => add(p, [1.66, 3.0, 0])), 0.04, { n: 4, ...FE });
    ring(g, hoop(0.17, 0, 10, 'z').map((p) => add(p, [4.2, 2.98, 0])), 0.045, { n: 4, ...FE }); chain(g, [[4.2, 2.86, 0], [4.2, 0.08, 0]], { L: 0.36, r: 0.04 });
    chain(g, sag([4.2, 1.1, 0], [0.2, 1.7, 0], 0.7, 10), { L: 0.32, r: 0.032 });
  }, { reach: 0.5, deep: 0.3, origin: 'base' });
}

/* ---------- a saint in a niche over a shelf of wax ---------- */
const FLOOR = 8;
function niche(make) {
  make('lamps', 'lampNiche', (g) => {
    const y = FLOOR, L = new Lump(823), st = new Lump(827), w = 0.78, spring = y + 4.0;
    courses(g, 0, -0.5, 4.3, 3.0, 0, 3.2, { h: 1.6 }); slab(g, [0, 3.3, -0.5], [4.5, 0.26, 3.2], { cuts: 2 }); courses(g, 0, -0.5, 3.9, 2.7, 3.42, y - 0.5, { h: 1.4 });
    // the shelf
    slab(g, [0, y - 0.32, 0.1], [4.9, 0.5, 3.5], { cuts: 3 }); g.box([0, y + 0.52, 0.86], [4.5, 1.2, 1.7], { tile: 'stone', bevel: 0.05, T: 4.6 }); slab(g, [0, y + 1.2, 0.84], [4.8, 0.2, 1.96], { cuts: 3 });
    for (const x of [-1.5, 0, 1.5]) g.box([x, y + 0.5, 1.72], [1.1, 0.74, 0.06], { tile: 'worn', bevel: 0.03 });
    // the wall, with a hollow in it
    both((s) => { courses(g, s * 1.32, -0.5, 1.06, 2.4, y, y + 7.2, { cuts: 1 }); g.at({ p: [s * 1.02, y + 1.3, 0.72] }, () => g.lathe([[0.17, 0], [0.17, 0.14], [0.12, 0.2], [0.1, 0.24], [0.1, 2.3], [0.17, 2.6], [0.19, 2.7]], { n: 8, tile: 'worn' })); });
    g.box([0, y + 2.9, -1.1], [1.9, 3.6, 0.9], { tile: 'soot', bevel: 0, T: 4, c: 1.9, skip: '-z' }); courses(g, 0, -0.5, 1.7, 2.3, y + 5.5, y + 7.2, { cuts: 1 }); courses(g, 0, -0.5, 3.6, 2.4, y + 7.2, y + 10.9, { h: 1.25 }); courses(g, 0, -0.5, 3.5, 2.34, y + 11.5, y + 16.4, { h: 1.25 }); g.box([0, y + 3, -1.5], [1.7, 6, 0.3], { tile: 'stone', bevel: 0, T: 6 });
    const A = pointed(w, spring, 0.5); voussoirs(g, A, 8, 0.24, 0.3, 0.86, { tile: 'worn', bevel: 0.03 });
    both((s) => plate(g, [...times(6, (k) => { const t = s < 0 ? k / 10 : 1 - k / 10; return A(t).slice(0, 2); }), [0, y + 5.7], [s * 0.86, y + 5.7], [s * 0.86, spring]], -0.6, 0.66, { tile: 'stone', T: 4, bevel: 0 }));
    // a gable over it, a cornice, and a broken head
    both((s) => sweep(g, [[s * 1.5, spring + 0.25, 0.84], [0, y + 6.25, 0.84]], SQUARE(0.26, 0.3), { tile: 'worn', up: [0, 0, 1] })); g.box([0, y + 6.3, 0.84], [0.3, 0.5, 0.34], { tile: 'worn', bevel: 0.05 });
    cornice(g, 0, y + 7.6, -0.5, 3.64, 2.44); band(g, 'tracery', [0, y + 9.4, 0.725], [3.4, 1.0]); g.box([0, y + 9.95, 0.7], [3.66, 0.09, 0.12], { ...BR, bevel: 0.02 }).box([0, y + 8.86, 0.7], [3.66, 0.09, 0.12], { ...BR, bevel: 0.02 });
    cornice(g, 0, y + 11.5, -0.5, 3.6, 2.4); cornice(g, 0, y + 17.1, -0.5, 3.5, 2.34); for (const [x, h, b, d] of [[-1.2, 0.7, 1.3, 0.04], [0.1, 0.5, 0.9, -0.05], [-1.3, 1.25, 0.8, -0.08]]) g.at({ p: [x, y + 17.1 + h / 2, -0.6], r: [0, d * 4, d] }, () => slab(g, [0, 0, 0], [b, 0.62, 1.7], { tile: 'stone' }));
    // half of the arch that once met the next one
    voussoirs(g, round(3.1, y + 14.4, 0, 1.12, 4.95), 7, 0.62, -1.15, 0.1, { tile: 'stone', alt: 'worn', bevel: 0.05, gap: 0.03, wild: 0.06, T: 2.2 });
    // whoever this was
    const o = [0, y + 1.32, -0.05]; g.box([0, y + 1.42, 0], [1.0, 0.3, 0.9], { tile: 'worn', bevel: 0.04 }); const p = (x, h, d) => [x, o[1] + 0.24 + h, o[2] + d];
    st.run([p(0, 0.05, 0), p(0, 0.9, 0), p(0, 1.55, -0.03)], (t) => mix(0.42, 0.25, t), 0.1).blob(p(0, 1.62, -0.02), [0.36, 0.2, 0.22], 0.12).blob(p(0.02, 2.06, 0.05), [0.17, 0.22, 0.19], 0.05).run([p(-0.24, 1.7, -0.06), p(-0.2, 2.1, -0.08), p(0, 2.34, -0.02), p(0.2, 2.1, -0.08), p(0.24, 1.7, -0.06)], 0.09, 0.08);
    both((s) => st.run([p(s * 0.33, 1.6, 0), p(s * 0.36, 1.2, 0.12), p(s * 0.06, 1.3, 0.34)], 0.1, 0.06)); times(7, (k) => st.run([p(-0.3 + k * 0.1, 1.05, 0.2 - abs(k - 3) * 0.02), p(-0.42 + k * 0.14, 0.02, 0.36 - abs(k - 3) * 0.05)], 0.05, 0.05)); st.run([p(0, 1.24, 0.38), p(0.02, 1.5, 0.36)], 0.07, 0.04);
    st.cast(g, { cell: 0.05, tris: 1500, tile: 'worn', T: 1.4, look: (q, n) => { const k = 0.82 + 0.3 * n[1]; return [k * 1.02, k, k * 0.94]; } });
    // more candles than names
    const row = []; for (let i = 0; i < 19; i++) { const x = -2.2 + i * 0.245, front = i % 2; row.push([x + g.R(-0.05, 0.05), y + 1.3, front ? 1.5 : g.R(0.95, 1.2), g.R(0.07, 0.12), g.R(0.2, 0.75) * (front ? 0.7 : 1), g.R() < 0.86 ? 1 : 0, front ? 0.36 : 0, front ? g.R(0.4, 1.35) : 0]); }
    vigil(g, L, row); L.cut([0, y - 0.05, 0], [0, -1, 0]).cast(g, { cell: 0.07, tris: 2100, look: waxed(y, y + 1.6, 0.14) });
    // a chimney of soot over the candles, and oil down the front of the shelf
    grime(g, ([x, yy, z], n) => {
      const smoke = yy > y + 1.6 && z > -0.9 ? clamp(1 - abs(x) / 1.9) * clamp((yy - y - 4.6) / 1.2) * clamp((y + 10.4 - yy) / 4.5) * 0.8 : 0;
      return max(smoke, n[1] < -0.25 && yy > y + 3 ? 0.7 : 0, z > 0.2 && yy < y + 1.12 && yy > y - 1.8 ? 0.72 * clamp((yy - y + 1.8) / 1.6) : 0);
    });
    warm(g, (x, yy, z) => clamp(1 - abs(yy - y - 1.5) / (yy > y + 1.5 ? 4.6 : 2.6)) ** 1.5 * (z > -0.7 ? 1 : 0.2));
  }, { reach: 1.1, deep: 0.5, rays: 28, origin: 'base' });
}

export const LAMPS_G = [tower, ruin, flyer, crane, arm, niche];
