// The Choir Stair, batch D: something in every court that belongs to whoever holds it. Two for each; the brief is in concept-art/realms/lamps-and-choir.
import { PI, TAU, abs, add, cos, cross, curve, hypot, max, min, mix, sin, spiral, sub, unit } from './propkit.mjs';
import { RIB, SQUARE, both, fold, hoop, plate, pointed, ring, rivet, skin, socket, sweep, times } from './propkit2.mjs';
import { GOLD, OLD, PB, arc, broken, flat, flue, needle } from './props_stair.mjs';
import { prism, shaft } from './props_stair2.mjs';
import { leaf } from './props_stair3.mjs';

const ST = { tile: 'stone', T: 1.3 }, OAK = { tile: 'oak', T: 1 }, BONE = { tile: 'ivory', T: 0.8 }, SPIN = [-PI, PI].map((v) => +v.toFixed(3));
const curl = (g, p, a, len, turns, r = 0.02, o = PB, z = 0) => g.tube(spiral([p[0], p[1]], a, len, turns, p[2] ?? z, 14), (t) => mix(r, r * 0.55, t), { n: 5, ...o, cap: true });

/* ---------- The Precentor ---------- */
function lectern(make) {
  make('stair', 'stairLectern', (g) => {
    g.at({ s: [1, 1, 0.58] }, () => { prism(g, [[1.3, 0], [1.3, 0.12], [1.26, 0.15], [1.04, 0.15], [1.04, 0.27], [1.0, 0.3], [0, 0.3]], 8); prism(g, [[1.31, 0.05], [1.32, 0.07], [1.31, 0.09]], 8, GOLD); });
    prism(g, [[0.3, 0.3], [0.32, 0.38], [0.16, 0.5], [0.12, 0.62], [0.12, 0.95], [0.2, 1.05], [0.2, 1.12], [0.1, 1.18]], 8); g.lathe([[0.13, 0.72], [0.17, 0.75], [0.13, 0.78]], { n: 8, ...GOLD });
    // two desks like two raised hands, each at an angle of its own, a book open on each of them
    const desk = (x, y, z, yaw, tilt, k, arm) => { sweep(g, curve([[0, 1.02, 0], [x * 0.35, y - 0.42, z * 0.4 - 0.05], [x * 0.9, y - 0.3, z - 0.03], [x, y - 0.02, z]], 4), RIB(0.09, 0.11), arm);
      g.at({ p: [x, y, z], r: [tilt, yaw, 0], s: k }, () => { const P = [[-0.42, -0.36], [0.42, -0.36], [0.6, 0.1], [0.72, 0.42], [0.5, 0.33], [0.3, 0.45], [0.14, 0.38], [0, 0.56], [-0.14, 0.38], [-0.3, 0.45], [-0.5, 0.33], [-0.72, 0.42], [-0.6, 0.1]]; g.at({ r: [-PI / 2, 0, 0] }, () => { plate(g, P, -0.025, 0.025, { ...OAK, bevel: 0.012 }); sweep(g, flat(P), SQUARE(0.03, 0.075), { ...GOLD, closed: true }); }); g.box([0, 0.05, 0.35], [0.84, 0.075, 0.04], { ...GOLD, bevel: 0.012 }); g.at({ p: [0, 0.03, 0.04], s: 0.92 }, () => { leaf(g, -1, 0.012, 0.42, 0.58, 0.05, 0.034, 0.1, 'score', 0.02); leaf(g, 1, 0.012, 0.42, 0.58, 0.05, 0.028, 0.25, 'score', -0.02); leaf(g, 1, 0.012, 0.36, 0.55, 0.075, 0.01, 0.8, 'score', 0.05); }); }); };
    desk(-0.52, 1.66, -0.16, 0.42, 0.72, 0.98, ST); desk(0.62, 1.27, 0.12, -0.5, 0.55, 0.84, ST);
    // rays behind, as on his crown
    for (const [a, h] of [[-0.62, 0.5], [-0.32, 0.78], [0, 1.02], [0.32, 0.74], [0.62, 0.46]]) g.at({ p: [0.05 + sin(a) * 0.16, 1.18 + cos(a) * 0.08, -0.12], r: [-0.05, 0, -a] }, () => g.lathe([[0.035, -0.08], [0.02, 0.1], [0.042, h * 0.62], [0.016, h * 0.7], [0, h * 1.08]], { n: 5, ...(h > 0.7 ? GOLD : OLD) }));
    // the rest, and his four batons. One lies where he put it down
    g.box([0.06, 1.2, 0.26], [0.42, 0.045, 0.1], { ...GOLD, bevel: 0.015 }); both((s) => plate(g, [[-0.05, 0], [0.05, 0], [0.07, 0.1], [0.025, 0.06], [-0.025, 0.06], [-0.07, 0.1]].map(([a, b]) => [a + 0.06 + s * 0.17, b + 1.21]), 0.24, 0.28, { ...GOLD, bevel: 0.006 })); sweep(g, [[0.05, 1.08, 0.1], [0.06, 1.18, 0.26]], RIB(0.05, 0.06), OLD);
    for (const [a, b] of [[[-0.36, 1.275, 0.3], [0.42, 1.3, 0.24]], [[-0.3, 1.3, 0.24], [0.44, 1.275, 0.31]], [[-0.25, 1.315, 0.28], [0.5, 1.33, 0.27]], [[-0.45, 0.325, 0.42], [0.25, 0.32, 0.5]]]) { g.tube([a, [0, 1, 2].map((k) => mix(a[k], b[k], 0.25)), b], (t) => mix(0.017, 0.006, t), { n: 5, ...BONE, cap: true }); g.tube([a, [0, 1, 2].map((k) => mix(a[k], b[k], 0.13))], 0.024, { n: 6, ...GOLD, cap: true }); }
  }, { origin: 'base', reach: 0.4, deep: 0.5 });
}

const BEAT = [0, 1.62, 0.1];
function beat(make) {
  make('stair', 'stairBeat', (g) => {
    g.box([0, 0.08, 0], [1.24, 0.16, 0.9], { ...ST, bevel: 0.03 }).box([0, 0.22, 0], [0.96, 0.13, 0.68], { ...ST, tile: 'veined', bevel: 0.03 }).box([0, 0.3, 0], [0.9, 0.04, 0.6], { ...GOLD, bevel: 0.012 });
    // a tall case that narrows, open at the front: the works can be seen in it
    for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) sweep(g, [[x * 0.34, 0.3, z * 0.22], [x * 0.17, 1.5, z * 0.13]], SQUARE(0.075, 0.075), { ...ST, up: [0, 0, 1] }); skin(g, 2, 2, (i, j) => [(j ? 1 : -1) * mix(0.33, 0.16, i), mix(0.32, 1.48, i), -0.2 + 0.07 * i], { ...ST, out: () => [0, 0, -1] }); skin(g, 2, 2, (i, j) => [(j ? 1 : -1) * mix(0.32, 0.15, i), mix(0.32, 1.48, i), -0.17 + 0.07 * i], { tile: 'hollow', T: 1.4, out: () => [0, 0, 1], c: 1.2 });
    for (const [x, y, r, z] of [[-0.06, 0.62, 0.17, 0.02], [0.09, 0.95, 0.12, 0.06], [-0.02, 1.2, 0.085, 0.02]]) { g.at({ p: [x, y, z], r: [PI / 2, 0, 0] }, () => g.lathe([[0, -0.02], [r, -0.02], [r, 0.02], [0, 0.02]], { n: 12, ...OLD })); times(12, (k) => { const a = (k / 12) * TAU; g.at({ p: [x + sin(a) * r * 1.06, y + cos(a) * r * 1.06, z], r: [0, 0, -a] }, () => g.box([0, 0, 0], [r * 0.24, r * 0.22, 0.036], { ...OLD, bevel: 0 })); }); rivet(g, [x, y, z + 0.02], [0, 0, 1], 0.03, 'brass'); }
    g.box([0, 1.52, 0], [0.46, 0.1, 0.38], { ...ST, bevel: 0.025 }).box([0, 1.58, 0], [0.4, 0.035, 0.32], { ...GOLD, bevel: 0.01 });
    // the fan: ribs from the pin, thin leaves of brass between them with gaps, a scale round the top. Nothing in it is lit
    const q = (r, a, z = -0.02) => [sin(a) * r, BEAT[1] + cos(a) * r, z], W = 0.37, N = 8; for (let i = 0; i <= N; i++) { const a = mix(-W, W, i / N); sweep(g, [q(0.12, a), q(i % 2 ? 1.86 : 1.98, a)], RIB(0.028, 0.05), { ...GOLD }); if (i === N) continue; const b = mix(-W, W, (i + 1) / N), e = (b - a) * 0.1; plate(g, [q(0.5, a + e), q(0.5, b - e), q(1.5, b - e), q(1.56, (a + b) / 2), q(1.5, a + e)].map(([x, y]) => [x, y]), -0.032, -0.02, { tile: i % 2 ? 'brass' : 'oldbrass', T: 0.8, bevel: 0.003 }); }
    for (const r of [1.62, 1.88]) sweep(g, times(13, (i) => q(r, mix(-W - 0.02, W + 0.02, i / 12))), SQUARE(0.035, 0.07), GOLD); for (let i = 0; i <= 4; i++) { const a = mix(-W + 0.03, W - 0.03, i / 4); g.at({ p: q(1.75, a, 0.012), r: [0, 0, -a] }, () => plate(g, [[-0.035, -0.07], [0.035, -0.07], [0.05, 0.03], [0, 0.09], [-0.05, 0.03]], -0.02, 0.012, { ...PB, bevel: 0.006 })); }
    for (const a of [-W, 0, W]) needle(g, [sin(a) * 1.92, BEAT[1] + cos(a) * 1.92, -0.02], 0.055, a ? 0.2 : 0.26, { crockets: 0, tile: 'oldbrass' });
    g.at({ p: [0, BEAT[1], -0.02], r: [PI / 2, 0, 0] }, () => g.lathe([[0, -0.09], [0.13, -0.08], [0.13, 0.05], [0.04, 0.07], [0.04, 0.12]], { n: 10, ...OLD }));
  }, { origin: 'base', reach: 0.4, deep: 0.5 });
  make('stair', 'stairBeat', (g) => {
    plate(g, [[-0.055, -0.2], [0.055, -0.2], [0.07, 0.0], [0.115, 0.9], [0.13, 1.22], [0, 1.6], [-0.13, 1.22], [-0.115, 0.9], [-0.07, 0.0]], -0.018, 0.018, { ...BONE, T: 1.6, bevel: 0.01, c: 1.15 }); sweep(g, [[0, 0.1, 0.02], [0, 1.4, 0.02]], RIB(0.03, 0.02), { ...GOLD, cap: false });
    g.at({ r: [PI / 2, 0, 0] }, () => g.lathe([[0, -0.03], [0.1, -0.03], [0.1, 0.03], [0.06, 0.06], [0, 0.07]], { n: 12, ...GOLD })); g.at({ p: [0, -0.27, 0] }, () => prism(g, [[0, -0.1], [0.085, -0.04], [0.085, 0.05], [0, 0.11]], 6, OLD)); socket(g, 'tip', [0, 1.6, 0.02]);
  }, { part: 'needle', at: BEAT, axis: [0, 0, 1], range: [-0.36, 0.36], ground: false, reach: 0.3, deep: 0.35 });
}

/* ---------- The Bell Without a Tongue ---------- */
const YOKE = [0, 3.72, 0];
function bell(make) {
  make('stair', 'stairBell', (g) => {
    // two side frames, open, and no beam over the bell: only the axle joins them
    both((s) => {
      g.box([s * 1.42, 0.12, 0], [0.74, 0.24, 1.55], { ...ST, bevel: 0.03 }).box([s * 1.42, 0.31, 0], [0.58, 0.14, 1.36], { ...ST, tile: 'veined', bevel: 0.03 }).box([s * 1.42, 0.4, 0], [0.52, 0.04, 1.28], { ...GOLD, bevel: 0.012 });
      for (const z of [-1, 1]) { sweep(g, curve([[s * 1.42, 0.4, z * 0.56], [s * 1.42, 1.7, z * 0.46], [s * 1.4, 2.9, z * 0.27], [s * 1.38, 3.6, z * 0.1]], 4), RIB(0.2, 0.17), { ...ST, up: [1, 0, 0] }); shaft(g, [s * 1.62, 0.42, z * 0.5], 0.045, 2.0); needle(g, [s * 1.62, 2.42, z * 0.5], 0.12, 0.85, { crockets: 1 }); g.bar([s * 1.62, 2.36, z * 0.5], [s * 1.42, 2.4, z * 0.37], 0.07, { tile: 'stone' }); }
      sweep(g, times(11, (i) => { const [z, y] = pointed(0.42, 1.2, 0.5)(i / 10); return [s * 1.42, y, z]; }), RIB(0.07, 0.11), { ...ST, up: [1, 0, 0] }); g.box([s * 1.42, 1.2, 0], [0.12, 0.08, 0.98], { ...GOLD, bevel: 0.015 }); ring(g, hoop(0.17, 0, 12, 'x').map((p) => add(p, [s * 1.41, 2.42, 0])), 0.035, { n: 5, tile: 'stone' });
      g.box([s * 1.37, 3.72, 0], [0.26, 0.36, 0.4], { ...ST, bevel: 0.03 }); g.at({ p: [s * 1.37, 3.72, 0], r: [0, 0, PI / 2] }, () => g.lathe([[0.09, -0.17], [0.15, -0.16], [0.15, 0.16], [0.09, 0.17]], { n: 12, ...GOLD })); needle(g, [s * 1.38, 3.9, 0], 0.24, 0.9, { crockets: 2 });
    });
    for (const z of [-0.5, 0.5]) g.box([0, 0.1, z], [2.2, 0.1, 0.12], { ...ST, bevel: 0.02 });
  }, { origin: 'base', reach: 0.6, deep: 0.5 });
  make('stair', 'stairBell', (g) => {
    g.at({ r: [0, 0, PI / 2] }, () => g.lathe([[0, -1.6], [0.06, -1.59], [0.075, -1.55], [0.075, -1.1], [0.1, -1.08], [0.1, 1.08], [0.075, 1.1], [0.075, 1.55], [0.06, 1.59], [0, 1.6]], { n: 10, ...OLD })); g.box([0, 0.0, 0], [1.5, 0.24, 0.26], { ...OAK, bevel: 0.04 }); for (const x of [-0.6, -0.22, 0.22, 0.6]) g.box([x, 0, 0], [0.08, 0.28, 0.3], { ...PB, bevel: 0.02 });
    for (const x of [-0.13, 0.13]) g.tube(curve([[x, -0.1, 0], [x * 1.5, -0.24, 0], [x * 1.1, -0.42, 0]], 3), 0.055, { n: 6, ...GOLD }); for (const z of [-0.12, 0.12]) g.tube(curve([[0, -0.1, z], [0, -0.24, z * 1.5], [0, -0.42, z * 1.1]], 3), 0.05, { n: 6, ...GOLD });
    // The bell. Its crack climbs from the lip at the front, wide enough to put a hand through
    const R = [[0.14, -0.36], [0.34, -0.38], [0.45, -0.46], [0.49, -0.62], [0.51, -0.9], [0.54, -1.2], [0.6, -1.48], [0.69, -1.72], [0.76, -1.88], [0.77, -1.95]], n = 26, m = R.length, at = [0.52, 0.5, 0.49, 0.47, 0.5, 0.42, 0.48, 0.38, 0.44, 0.4], wide = [0, 0, 0, 0, 0.012, 0.05, 0.07, 0.12, 0.15, 0.2], ang = (i, j) => at[i] + wide[i] + (j / n) * (TAU - 2 * wide[i]);
    const wall = (k, dy) => (i, j) => { const a = ang(i, j), r = R[i][0] * k - (k < 1 ? 0.012 : 0); return [sin(a) * r, R[i][1] + dy, cos(a) * r]; }, out = wall(1, 0), inn = wall(0.9, -0.03);
    skin(g, m, n + 1, out, { uv: (i, j) => g.uv('bell', fold(j / 6.5), (R[0][1] - R[i][1]) / 1.6), out: (p) => [p[0], 0.3, p[2]], c: 1.05 }); skin(g, m, n + 1, (i, j) => { const p = inn(i, j); return i === m - 1 ? [p[0], out(i, j)[1], p[2]] : p; }, { tile: 'hollow', T: 1.3, out: (p) => [-p[0], -0.4, -p[2]], c: (i) => mix(0.5, 1.25, i / (m - 1)) }); skin(g, 2, n + 1, (i, j) => { const p = i ? inn(m - 1, j) : out(m - 1, j); return [p[0], R[m - 1][1], p[2]]; }, { ...GOLD, out: () => [0, -1, 0] });
    for (const j of [0, n]) skin(g, m - 3, 2, (i, k) => { const q = i + 3, p = k ? inn(q, j) : out(q, j); return q === m - 1 ? [p[0], R[q][1], p[2]] : p; }, { ...GOLD, out: () => { const a = at[7]; return j ? [-cos(a), 0, sin(a)].map((v) => -v) : [cos(a), 0, -sin(a)].map((v) => -v); }, c: 1.2 });
    for (const [r, y] of [[0.5, -0.58], [0.55, -1.12], [0.66, -1.6]]) { const i0 = 0.42 + (y < -1 ? 0.09 : 0.0), i1 = TAU + 0.42 - (y < -1 ? 0.09 : 0); g.tube(times(27, (i) => { const a = mix(i0, i1, i / 26); return [sin(a) * r * 1.02, y, cos(a) * r * 1.02]; }), 0.022, { n: 4, ...OLD }); }
    // in the throat there is an eye, and one torn link, and nothing else
    ring(g, hoop(0.075, 0, 9, 'x').map((p) => add(p, [0, -0.52, 0])), 0.024, { ...PB }); g.tube(curve([[0.02, -0.56, 0.05], [0.05, -0.68, 0.06], [0.02, -0.76, 0.02]], 3), (t) => mix(0.022, 0.012, t), { n: 5, ...PB, cap: true }); socket(g, 'throat', [0, -1.7, 0], { axis: [0, -1, 0] });
  }, { part: 'bell', at: YOKE, axis: [1, 0, 0], range: [-0.55, 0.55], ground: false, reach: 0.7, deep: 0.5 });
}

function tongue(make) {
  make('stair', 'stairTongue', (g) => {
    // two trestles, their tops worn hollow by the weight
    for (const [x, yaw, h] of [[-0.62, 0.42, 0.46], [0.56, 0.3, 0.72]]) g.at({ p: [x, 0, 0], r: [0, yaw, 0] }, () => { for (const z of [-1, 1]) both((s) => sweep(g, [[s * 0.2, 0, z * 0.42], [s * 0.05, h, z * 0.34]], SQUARE(0.085, 0.085), { ...OAK, up: [0, 0, 1] })); plate(g, [[-0.5, h - 0.05], [0.5, h - 0.05], [0.5, h + 0.09], [0.26, h + 0.07], [0.12, h + 0.0], [-0.12, h + 0.0], [-0.26, h + 0.07], [-0.5, h + 0.09]], -0.07, 0.07, { ...OAK, bevel: 0.018 }); });
    // turn the saddles across the trestles
    const D = unit([1.3, 0.3, -0.42]), O = [-0.02, 0.76, -0.02], X = unit(cross([0, 1, 0], D)), Y = cross(D, X), at = (d, a, r) => add(add(add(O, D, d), X, cos(a) * r), Y, sin(a) * r);
    // the weight: a drum of iron bound in brass, blunt spikes round either end, and the shank it swung by
    const body = [[0, -0.98], [0.19, -0.98], [0.25, -0.93], [0.25, -0.78], [0.21, -0.74], [0.21, -0.36], [0.24, -0.33], [0.24, -0.2], [0.12, -0.12], [0.075, 0.0], [0.065, 0.55], [0.1, 0.62], [0.1, 0.72], [0.05, 0.76]]; skin(g, body.length, 13, (i, j) => at(body[i][1], (j / 12) * TAU, body[i][0]), { ...PB, T: 0.8, out: (p) => { const d = sub(p, O), t = d[0] * D[0] + d[1] * D[1] + d[2] * D[2]; return t < -0.975 ? D.map((v) => -v) : sub(d, D.map((v) => v * t)); }, c: 1.2 });
    for (const [d, r] of [[-0.86, 0.262], [-0.26, 0.252], [0.67, 0.112]]) skin(g, 4, 13, (i, j) => at(d + [-0.05, -0.04, 0.04, 0.05][i], (j / 12) * TAU, r * [0.97, 1.04, 1.04, 0.97][i]), { ...GOLD, out: (p) => sub(sub(p, O), D.map((v) => v * d)) }); for (const d of [-0.86, -0.26]) times(6, (k) => { const a = (k / 6) * TAU + 0.3, p = at(d, a, 0.25), n = unit(sub(at(d, a, 1), at(d, a, 0))); g.tube([p, add(p, n, 0.045), add(p, n, 0.1)], (t) => mix(0.036, 0.004, t), { n: 5, ...PB }); });
    // the shackle that gave: one arm still bent, one gone at the root
    const S = at(0.76, 0, 0); g.tube(curve([add(add(S, Y, 0.06), D, -0.02), add(add(S, D, 0.09), Y, 0.13), add(add(S, D, 0.24), Y, 0.13), add(add(S, D, 0.31), Y, 0.03)], 4), (t) => mix(0.038, 0.03, t), { n: 6, ...PB, cap: true }); g.tube([add(S, Y, -0.05), add(add(S, D, 0.07), Y, -0.1)], (t) => mix(0.038, 0.022, t), { n: 6, ...PB, cap: true });
    // and a few links on the floor
    const link = (p, yaw, tilt, L = 0.17, W = 0.1) => g.at({ p, r: [tilt, yaw, 0] }, () => ring(g, times(12, (i) => { const a = (i / 12) * TAU; return [cos(a) * L * (abs(cos(a)) > 0.8 ? 0.95 : 1.15), 0, sin(a) * W]; }), 0.034, { n: 5, ...PB })); link([0.86, 0.034, 0.38], 0.5, 0); link([0.62, 0.075, 0.42], -0.2, 0.55); link([0.36, 0.034, 0.44], 0.35, 0); link([-0.2, 0.034, 0.42], 1.2, 0); broken(g, [0.98, 0.04, 0.12], [0.07, 0.05, 0.06], 91, { tris: 24, cuts: [[[0, 0.002, 0], [0, -1, 0]]] });
  }, { origin: 'base', reach: 0.35, deep: 0.5 });
}

/* ---------- The Glass Soloist ---------- */
function mirror(make) {
  make('stair', 'stairMirror', (g) => {
    prism(g, [[0.33, 0], [0.33, 0.07], [0.3, 0.1], [0.24, 0.1], [0.22, 0.17], [0.1, 0.24], [0.06, 0.4], [0.1, 0.46], [0.1, 0.5], [0.045, 0.53]], 8); g.lathe([[0.065, 0.3], [0.1, 0.33], [0.065, 0.36]], { n: 8, ...GOLD }); for (let k = 0; k < 4; k++) { const a = (k * PI) / 2 + PI / 4; g.tube([[sin(a) * 0.2, 0.12, cos(a) * 0.2], [sin(a) * 0.17, 0.26, cos(a) * 0.17], [sin(a) * 0.05, 0.36, cos(a) * 0.05]], 0.018, { n: 5, ...OLD }); }
  }, { origin: 'base', reach: 0.3, deep: 0.5 });
  make('stair', 'stairMirror', (g) => {
    g.lathe([[0.045, -0.02], [0.07, 0.01], [0.03, 0.05], [0.03, 0.12]], { n: 8, ...GOLD });
    // one tall leaf of glass, cut in facets on both faces, no two turned the same way
    const E = [[0, 0.1], [0.3, 0.34], [0.5, 0.86], [0.55, 1.42], [0.42, 1.95], [0.2, 2.3], [0, 2.5], [-0.2, 2.26], [-0.42, 1.9], [-0.55, 1.36], [-0.49, 0.8], [-0.29, 0.33]], I = [[0.0, 0.62], [0.22, 1.0], [0.25, 1.5], [0.05, 1.95], [-0.22, 1.56], [-0.24, 0.98]], C = [0.02, 1.32], lift = 0.055, F = [[0, 1, 'I0'], [1, 2, 'I1'], [2, 3, 'I1'], [3, 4, 'I2'], [4, 5, 'I2'], [5, 6, 'I3'], [6, 7, 'I3'], [7, 8, 'I4'], [8, 9, 'I4'], [9, 10, 'I5'], [10, 11, 'I5'], [11, 0, 'I0']];
    for (const s of [1, -1]) { const e = (i) => [...E[i % 12], s * 0.012], q = (i) => [...I[i % 6], s * (0.045 + 0.012 * sin(i * 2.4))], face = (P, c) => { const n = unit(cross(sub(P[1], P[0]), sub(P[2], P[0]))), nn = n[2] * s < 0 ? n.map((v) => -v) : n, id = P.map((p) => g.v(p, nn, g.uv('mirror', min(1, max(0, 0.5 + p[0] / 1.2 + nn[0] * 0.6)), min(1, max(0, 1 - p[1] / 2.6 + nn[1] * 0.4))), { c })); g.tri(id[0], id[1], id[2]); };
      F.forEach(([a, b, k], i) => { const j = +k[1]; face([e(a), e(b), q(j)], 1.0 + 0.2 * sin(i * 2.1)); }); for (const [a, j, l] of [[1, 0, 1], [3, 1, 2], [5, 2, 3], [7, 3, 4], [9, 4, 5], [11, 5, 0]]) face([e(a), q(j), q(l)], 1.05 + 0.18 * sin(a * 1.7)); times(6, (i) => face([[...C, s * (lift + 0.02)], q(i), q(i + 1)], 1.12 + 0.13 * sin(i * 3.1))); }
    // lead along its edge, gilt outside that. Splinters of her wings stand out from it
    sweep(g, flat(E), RIB(0.06, 0.085), { ...PB, closed: true }); const O = E.map(([x, y], i) => { const m = [0, 1.3], d = unit([x - m[0], (y - m[1]) * 0.55, 0]); return [x + d[0] * 0.055, y + d[1] * 0.055]; }); sweep(g, flat(O.slice(1)), RIB(0.045, 0.06), { ...GOLD });
    for (const [i, a, l, w, key] of [[2, 1.15, 0.24, 0.07, 'violet'], [3, 0.85, 0.27, 0.08, 'blue'], [4, 0.55, 0.36, 0.075, 'violet'], [5, 0.3, 0.3, 0.06, 'pearl'], [10, -1.2, 0.22, 0.07, 'blue'], [9, -0.9, 0.26, 0.08, 'violet'], [8, -0.6, 0.38, 0.075, 'rose'], [7, -0.3, 0.27, 0.06, 'pearl']]) g.at({ p: [...O[i], 0], r: [0, 0, -a] }, () => { plate(g, [[-w * 0.5, -0.02], [w * 0.5, -0.02], [w * 0.7, l * 0.5], [0, l], [-w * 0.5, l * 0.42]], -0.013, 0.013, { tile: key, T: 0.4, bevel: 0.007 }); g.box([0, 0, 0], [w * 1.3, 0.03, 0.05], { ...GOLD, bevel: 0.006 }); }); g.at({ p: [0, 2.53, 0] }, () => needle(g, [0, 0, 0], 0.06, 0.18, { crockets: 0, tile: 'brass' }));
    both((s) => curl(g, [s * 0.05, 0.12, 0], s > 0 ? 0.25 : PI - 0.25, 0.55, s * 0.95, 0.024, GOLD));
  }, { part: 'pane', at: [0, 0.5, 0], axis: [0, 1, 0], range: SPIN, ground: false, reach: 0.25, deep: 0.3 });
}

function frames(make) {
  make('stair', 'stairFrames', (g) => {
    g.box([0, 0.09, 0], [1.7, 0.18, 0.8], { ...ST, bevel: 0.03, cuts: 2 }); both((s) => g.at({ p: [s * 1.46, 0, 0.06], r: [0, -s * 0.36, 0] }, () => g.box([0, 0.07, 0], [1.42, 0.14, 0.5], { ...ST, bevel: 0.03 })));
    // surrounds of black wood on stone, gilt inside. Each one was broken out of its glass by somebody in a hurry
    const frame = (w, y0, sp, lean, from, to, seed) => { const N = 28, way = (t) => { const L = [sp - y0, 2.0 * w, sp - y0], q = t * (L[0] + L[1] + L[2]); if (q < L[0]) return [-w, y0 + q]; if (q > L[0] + L[1]) return [w, sp - (q - L[0] - L[1])]; const [x, y] = pointed(w, sp, lean)((q - L[0]) / L[1]); return [x, y]; }, P = times(N + 1, (i) => [...way(mix(from, to, i / N)), 0]);
      sweep(g, P, [[-0.1, 0.05], [-0.04, 0.12], [0.06, 0.1], [0.1, 0.0], [0.06, -0.1], [-0.04, -0.12], [-0.1, -0.05]], { ...ST, T: 1.2 }); const Q = P.map(([x, y]) => { const m = [0, min(sp + 0.1, max(y0 + 0.3, y))], d = unit([m[0] - x, (m[1] - y), 0]); return [x + d[0] * 0.12, y + d[1] * 0.12, 0]; }); sweep(g, Q.slice(1, -1), SQUARE(0.03, 0.12), GOLD); g.box([0, y0 + 0.02, 0], [w * 2 + 0.22, 0.12, 0.26], { ...ST, tile: 'veined', bevel: 0.025 }).box([0, y0 + 0.1, 0], [w * 2 - 0.1, 0.03, 0.18], { ...GOLD, bevel: 0.008 });
      // splinters along the inside, lead still curling from the corners
      times(9, (i) => { const [x, y] = Q[3 + i * 2 + (i > 5 ? 4 : 0)] ?? Q.at(-3), m = [0, min(sp + 0.2, max(y0 + 0.5, y + 0.05 * sin(i * 5)))], d = unit([m[0] - x, m[1] - y, 0]), l = 0.1 + 0.13 * abs(sin(i * 2.3 + seed)), t = [-d[1], d[0]]; plate(g, [[x + t[0] * 0.045, y + t[1] * 0.045], [x + d[0] * l, y + d[1] * l], [x - t[0] * 0.045, y - t[1] * 0.045]], -0.006, 0.006, { tile: ['blue', 'violet', 'pearl', 'lead'][(i + seed) % 4], T: 0.5, bevel: 0.002 }); });
      return Q; };
    const grip = (x, y, s, up, k = 1) => { curl(g, [x, y, 0.02], s > 0 ? PI - up * 0.35 : up * 0.35, 0.62 * k, s * up * 1.1, 0.026); curl(g, [x, y, -0.02], up * 1.35, 0.42 * k, s * up * 1.0, 0.02); g.box([x + s * 0.03, y, 0], [0.13, 0.13, 0.28], { ...PB, bevel: 0.03 }); };
    g.at({ p: [0, 0, 0] }, () => { frame(0.7, 0.3, 2.45, 0.8, 0, 1, 1); both((s) => { grip(s * 0.62, 0.46, s, 1); grip(s * 0.62, 2.42, s, -1); }); both((s) => needle(g, [s * 0.78, 2.4, 0], 0.12, 0.9, { crockets: 1 })); needle(g, [0, 3.6, 0], 0.13, 0.65, { crockets: 2 }); });
    for (const [s, from, to, seed] of [[-1, 0, 0.62, 2], [1, 0.0, 1, 3]]) g.at({ p: [s * 1.46, 0, 0.06], r: [0, -s * 0.36, s * -0.045] }, () => { const Q = frame(0.53, 0.24, 1.72, 0.75, from, to, seed); if (to < 1) { broken(g, [...Q.at(-1).slice(0, 2), 0], [0.13, 0.12, 0.13], 95, { tris: 40 }); sweep(g, [[0.53, 0.3, 0], [0.53, 1.02, 0]], [[-0.1, 0.05], [0.06, 0.1], [0.1, 0], [0.06, -0.1], [-0.1, -0.05]], { ...ST }); broken(g, [0.53, 1.04, 0], [0.12, 0.12, 0.12], 96, { tris: 36 }); } both((q) => { grip(q * 0.46, 0.4, q, 1, 0.8); if (q < 0 || to === 1) grip(q * 0.46, 1.7, q, -1, 0.8); }); if (to === 1) needle(g, [0, 2.58, 0], 0.11, 0.55, { crockets: 1 }); needle(g, [s * 0.6, 1.72, 0], 0.1, 0.65, { crockets: 0 }); });
    // the piece that came off lies at its foot
    g.at({ p: [-0.86, 0.21, 0.28], r: [PI / 2, 0, 0.5] }, () => sweep(g, times(6, (i) => [...pointed(0.53, 0, 0.75)(0.55 + i * 0.07).slice(0, 2), 0].map((v, k) => v - [0.3, 0.3, 0][k])), RIB(0.16, 0.18), ST));
  }, { origin: 'base', reach: 0.5, deep: 0.5 });
}

/* ---------- The Rest ---------- */
const DRUM = [-0.12, 1.12, -0.16];
function drum(make) {
  make('stair', 'stairDrum', (g) => {
    g.box([0, 0.1, 0], [3.5, 0.2, 1.5], { ...ST, bevel: 0.03, cuts: 3 }).box([0, 0.26, 0], [3.2, 0.14, 1.24], { ...OAK, bevel: 0.025 }).box([0, 0.34, 0], [3.1, 0.03, 1.14], { ...GOLD, bevel: 0.01 });
    // cheeks, pierced, rising to thin points
    both((s) => { const x = DRUM[0] + s * 1.24; g.at({ p: [x, 0, DRUM[2]], r: [0, PI / 2, 0] }, () => { both((q) => { sweep(g, curve([[q * 0.5, 0.34, 0], [q * 0.46, 0.8, 0], [q * 0.22, 1.02, 0]], 4), RIB(0.13, 0.13), ST); sweep(g, curve([[q * 0.24, 1.2, 0], [q * 0.3, 1.5, 0], [0, 1.78, 0]], 4), RIB(0.09, 0.1), { ...ST, cap: false }); }); ring(g, hoop(0.24, 0, 14, 'z').map((p) => add(p, [0, 1.12, 0])), 0.07, { n: 6, tile: 'stone' }); g.box([0, 0.44, 0], [1.08, 0.12, 0.14], { ...ST, bevel: 0.025 }); }); g.at({ p: [x, 1.12, DRUM[2]], r: [0, 0, PI / 2] }, () => g.lathe([[0.1, -0.09], [0.18, -0.08], [0.18, 0.08], [0.1, 0.09]], { n: 12, ...GOLD })); needle(g, [x, 1.72, DRUM[2]], 0.11, 0.38, { crockets: 0 }); });
    // the comb: long teeth of steel, a few snapped short, held under a brass bar. No tooth touches a pin now
    g.box([DRUM[0], 0.66, 0.5], [2.2, 0.62, 0.13], { ...OAK, bevel: 0.02 }); g.box([DRUM[0], 1.0, 0.53], [2.24, 0.07, 0.24], { ...GOLD, bevel: 0.018 }); times(24, (i) => { const x = DRUM[0] - 1.04 + (i + 0.5) * (2.08 / 24), gone = [5, 13, 14, 20].includes(i), l = gone ? 0.07 : mix(0.23, 0.14, i / 23); g.box([x, 0.99, 0.44 - l / 2], [0.052, 0.02, l], { tile: 'tin', T: 0.6, bevel: 0.005 }); }); times(6, (i) => rivet(g, [DRUM[0] - 0.95 + i * 0.38, 1.035, 0.56], [0, 1, 0], 0.028, 'oldbrass'));
    // teeth that broke off
    for (const [x, z, a] of [[0.3, 0.68, 0.6], [0.44, 0.66, 1.9], [-0.7, 0.7, 0.2]]) g.at({ p: [x, 0.215, z], r: [0, a, 0] }, () => g.box([0, 0, 0], [0.15, 0.018, 0.045], { tile: 'tin', T: 0.6, bevel: 0.004 }));
    g.box([-1.62, 0.42, 0.2], [0.3, 0.16, 0.5], { ...OAK, bevel: 0.025 });
  }, { origin: 'base', reach: 0.5, deep: 0.55 });
  make('stair', 'stairDrum', (g) => {
    g.at({ r: [0, 0, PI / 2] }, () => { g.lathe([[0, -1.44], [0.07, -1.42], [0.07, -1.12], [0.3, -1.1], [0.48, -1.09], [0.5, -1.06], [0.5, -0.98], [0.47, -0.96], [0.47, 0.96], [0.5, 0.98], [0.5, 1.06], [0.48, 1.09], [0.3, 1.1], [0.07, 1.12], [0.07, 1.4], [0, 1.41]], { n: 22, ...OLD, T: 1.2 }); for (const y of [-0.98, 0.98]) g.lathe([[0.472, y - 0.012], [0.51, y], [0.472, y + 0.012]], { n: 22, ...GOLD }); });
    // pins, in rows with rests in them
    const key = [0b110100110100, 0b101101000011, 0b011000111010, 0b100110101100, 0b111000010110, 0b001011100101, 0b110010011001, 0b010111001000, 0b101000110111, 0b011101000110, 0b000110111000, 0b110011010010]; times(23, (c) => { const x = -0.92 + c * 0.0836, w = key[(c * 5) % 12] ^ (c * 37); times(16, (k) => { if (!((w >> (k % 12)) & 1) || (k + c) % 7 === 0) return; const a = (k / 16) * TAU + (c % 2) * 0.12; g.at({ p: [x, cos(a) * 0.475, sin(a) * 0.475], r: [a, 0, 0] }, () => g.box([0, 0.036, 0], [0.036, 0.09, 0.036], { tile: 'ivory', T: 0.6, bevel: 0, skip: '-y', c: 1.15 })); }); });
    // the key: a pair of wings, big enough for two hands
    g.at({ p: [-1.47, 0, 0], r: [0, 0, PI / 2] }, () => { g.box([0, 0, 0], [0.22, 0.16, 0.1], { ...OLD, bevel: 0.03 }); both((s) => { sweep(g, times(17, (i) => { const a = (i / 16) * TAU; return [s * (0.27 + cos(a) * 0.2), sin(a) * 0.16 * (1 + 0.25 * cos(a)), 0]; }).slice(0, -1), RIB(0.075, 0.09), { ...GOLD, closed: true }); curl(g, [s * 0.42, 0.0, 0], s > 0 ? 1.2 : PI - 1.2, 0.36, s * 0.8, 0.026, OLD); }); });
  }, { part: 'drum', at: DRUM, axis: [1, 0, 0], range: SPIN, ground: false, reach: 0.4, deep: 0.4 });
}

const KEY = 5, KW = 0.2, STEP = 0.042, key0 = (i) => [-1.0 + (i + 0.5) * KW, 0.46 + i * STEP]; // which key moves; how wide each is, how much higher than the last
function natural(g, l, c = 1.1, chip = 0) { g.box([0, 0.0, l / 2], [KW - 0.018, 0.075, l], { tile: 'ivory', T: 0.9, bevel: 0.012, c }); g.box([0, -0.055, l - 0.035], [KW - 0.04, 0.05, 0.05], { ...GOLD, bevel: 0.01 }); if (chip) broken(g, [chip * 0.07, 0.02, l - 0.02], [0.05, 0.04, 0.06], 98, { tris: 20 }); }
function keys(make) {
  make('stair', 'stairKeys', (g) => {
    // a case of black stone that climbs with the keys: every key is a stair
    g.box([0, 0.06, 0], [2.6, 0.12, 1.05], { ...ST, bevel: 0.025, cuts: 3 }); times(10, (i) => { const [x, y] = key0(i); g.box([x, 0.12 + (y - 0.26) / 2, 0.04], [KW + 0.002, y - 0.26, 0.8], { tile: i % 4 === 2 ? 'veined' : 'stone', T: 1.3, bevel: 0 }); g.box([x, y + 0.02, -0.42], [KW + 0.002, 0.24, 0.17], { ...ST, bevel: 0.0 }).box([x, y + 0.155, -0.42], [KW + 0.002, 0.035, 0.21], { ...GOLD, bevel: 0.008 }); g.quad([[x - KW / 2, y - 0.135, 0.44], [x + KW / 2, y - 0.135, 0.44], [x + KW / 2, y - 0.135, -0.34], [x - KW / 2, y - 0.135, -0.34]], g.whole('hollow'), { n: [0, 1, 0], c: 0.55 }); });
    // ends like the ends of a pew, one higher than the other
    for (const [x, h, s] of [[-1.13, 0.66, -1], [1.13, 1.08, 1]]) { g.at({ p: [x, 0, 0], r: [0, -PI / 2, 0] }, () => plate(g, [[-0.5, 0.1], [0.46, 0.1], [0.47, h * 0.55], [0.4, h * 0.72], [0.2, h * 0.8], [-0.1, h * 0.86], [-0.3, h], [-0.5, h]].map(([a, b]) => [a, b]), -0.1, 0.1, { ...ST, bevel: 0.022 })); needle(g, [x, h - 0.02, -0.4], 0.12, s > 0 ? 0.1 : 0.34, { crockets: 0 }); }
    // the keys that are left. Where one is gone it is dark
    times(10, (i) => { if (i === KEY || i === 2 || i === 7) return; const [x, y] = key0(i); g.at({ p: [x, y, -0.33], r: [i === 8 ? 0.13 : 0, i === 8 ? 0.05 : 0, 0] }, () => natural(g, i === 3 ? 0.52 : 0.8, i % 2 ? 1.02 : 1.14, i === 6 ? 1 : i === 0 ? -1 : 0)); if (i === 3) broken(g, [x, y, 0.19], [0.09, 0.05, 0.05], 99, { tris: 24, tile: 'ivory' }); });
    for (const i of [0, 1, 3, 5, 7, 8]) { const [x, y] = key0(i); g.box([x + KW / 2, y + 0.075 + STEP, -0.1], [0.085, 0.1, 0.44], { ...OAK, tile: 'oak', bevel: 0.016, c: 0.8 }); }
    // one lies in front, on its side
    g.at({ p: [-0.42, 0.17, 0.455], r: [0, 1.45, 1.2] }, () => g.box([0, 0, 0], [0.13, 0.06, 0.62], { tile: 'ivory', T: 0.9, bevel: 0.012 }));
  }, { origin: 'base', reach: 0.35, deep: 0.55 });
  make('stair', 'stairKeys', (g) => natural(g, 0.8, 1.2), { part: 'key', at: [...key0(KEY), -0.33], axis: [1, 0, 0], range: [0, 0.13], ground: false, reach: 0.2, deep: 0.35 });
}

/* ---------- Evensong ---------- */
// a pipe that turns to face us and opens: along a line, rad(t) wide
function horn(g, P, rad, { n = 14, tile = 'tin', seam = 0 } = {}) {
  const m = P.length, D = P.map((_, i) => unit(sub(P[min(m - 1, i + 1)], P[max(0, i - 1)]))); const at = (i, j, k, back = 0) => { const X = unit(cross([1, 0.0001, 0], D[i])), Z = unit(cross(D[i], X)), a = (j / n) * TAU, r = rad(i / (m - 1)) * k; return add(add(add(P[i], X, cos(a) * r), Z, sin(a) * r), D[i], back); };
  skin(g, m, n + 1, (i, j) => at(i, j, 1), { tile, T: 1.4, out: (p, i) => sub(p, P[i]), c: (i, j) => (j % 7 === seam ? 1.16 : 1.0) });
  const q = Math.floor(m * 0.55); skin(g, m - q, n + 1, (i, j) => at(i + q, j, 0.9), { tile: 'hollow', T: 1.5, out: (p, i) => sub(P[i + q], p), c: (i) => mix(0.35, 1.27, (i / (m - q - 1)) ** 2) }); skin(g, 2, n + 1, (i, j) => at(m - 1, j, i ? 0.9 : 1.05), { ...GOLD, out: () => D[m - 1], c: 1.15 }); skin(g, 2, n + 1, (i, j) => at(m - 1, j, i ? 1.05 : 1.0, i ? 0 : -0.07), { ...GOLD, out: (p) => sub(p, P[m - 1]) });
  const o = g.v(P[q], D[q], g.uv('hollow', 0.5, 0.5), { c: 0.2 }), v = times(n, (j) => g.v(at(q, j, 0.9), D[q], g.uv('hollow', 0.5, 0.5), { c: 0.2 })); v.forEach((k, j) => g.tri(o, k, v[(j + 1) % n]));
}
function voices(make) {
  make('stair', 'stairVoices', (g) => {
    g.box([0, 0.1, -0.02], [6.7, 0.2, 1.42], { ...ST, bevel: 0.035, cuts: 5 });
    // Three towers that began as one, each of its own height, each with a mouth that says something else
    const T = [[-2.05, 5.3, 0.17, -0.2, 0.62, 'gilttin', -1], [0.18, 7.0, 0.23, 0.0, 0.74, 'tin', 0], [2.28, 3.95, 0.15, 0.14, 0.55, 'tin', 1]];
    T.forEach(([x, H, r, lean, R, tile, s], q) => g.at({ p: [x, 0, 0] }, () => {
      const w = q === 1 ? 0.82 : 0.7; g.at({ s: [1, 1, 0.8] }, () => { prism(g, [[w, 0.2], [w, 0.32], [w * 0.86, 0.42], [w * 0.84, 1.02], [w * 1.02, 1.14], [w * 1.02, 1.24], [0, 1.24]], 8); prism(g, [[w * 1.03, 1.17], [w * 1.045, 1.19], [w * 1.03, 1.21]], 8, GOLD); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU + PI / 8; g.box([sin(a) * w * 0.86, 0.72, cos(a) * w * 0.86], [0.07, 0.62, 0.07], { ...ST, bevel: 0.015 }); } });
      const y = H - R, P = curve([[0, 1.2, -0.12], [lean * 0.4, mix(1.2, y, 0.5), -0.2], [lean, y - 0.75, -0.24], [lean, y - 0.22, -0.16], [lean, y - 0.02, 0.14], [lean, y, 0.42], [lean, y, 0.63]], 4); horn(g, P, (t) => (t < 0.62 ? mix(r * 0.75, r * 1.15, t / 0.62) : mix(r * 1.15, R, ((t - 0.62) / 0.38) ** 2.1)), { tile, seam: q * 2 }); socket(g, 'throat', [lean, y, 0.3], { axis: [0, 0, 1], radius: +(R * 0.6).toFixed(2) });
      for (const k of [0.3, 0.62]) { const p = P[Math.round(k * 12)]; g.at({ p }, () => g.lathe([[r * 0.95, -0.05], [r * 1.3, -0.02], [r * 1.3, 0.03], [r * 0.95, 0.06]], { n: 12, ...GOLD })); }
      // smaller pipes stand about it, and fall away on the outer side
      const F = q === 1 ? [[-0.5, 4.6, 0.1], [-0.28, 5.5, 0.11], [0.3, 5.0, 0.11], [0.52, 3.9, 0.095], [-0.36, 2.6, 0.075], [0.36, 2.2, 0.07], [0.0, 1.9, 0.06]] : [[s * 0.44, H * 0.5, 0.09], [s * 0.22, H * 0.64, 0.1], [-s * 0.28, H * 0.72, 0.1], [-s * 0.5, H * 0.44, 0.08], [s * 0.3, H * 0.4, 0.065], [-s * 0.18, H * 0.36, 0.06]]; F.forEach(([a, h, b], i) => flue(g, [a, 1.23, i < 4 ? -0.3 + 0.05 * (i % 2) : 0.34], b, h - 1.23, { foot: 0.26, n: 6, collar: i < 4, tile: (i + q) % 3 ? 'tin' : 'gilttin' }));
      // over every mouth a thin ring, not quite level
      const o = [lean + 0.04 * (q - 1), H + (q === 1 ? 0.13 : 0.16), 0.12]; ring(g, hoop(0.34 + 0.05 * (q === 1), 0, 20).map(([a, , c]) => add(o, [a, a * 0.16 * (q - 1) + c * 0.12, c])), 0.02, { n: 4, ...GOLD }); g.tube([[lean, H - 0.12, 0.1], add(o, [0, -0.02, -0.33])], 0.014, { n: 4, ...OLD });
    }));
    // wings: thin closed pipes laid over one another like feathers, from the outer towers down
    both((s) => times(6, (k) => { const x0 = s < 0 ? -2.5 : 2.62, y0 = (s < 0 ? 2.9 : 2.2) - k * 0.17, a = mix(0.42, 1.12, k / 5), l = [1.9, 1.75, 1.5, 1.25, 1.0, 0.8][k] * (s < 0 ? 1 : 0.8), top = [min(3.44, abs(x0) + sin(a) * l * 0.62) * s, y0 + cos(a) * l, -0.42 + k * 0.05]; g.tube([[x0 - s * 0.1, y0 - 0.25, -0.4 + k * 0.05], [mix(x0, top[0], 0.55), mix(y0, top[1], 0.45), -0.42 + k * 0.05], top], (t) => mix(0.05, 0.012, t ** 3), { n: 6, tile: k % 2 ? 'gilttin' : 'tin', T: 0.9, cap: true }); }));
    // what joined them has snapped
    for (const [a, b, c, h] of [[-1.55, -0.95, 0.35, 81], [-0.45, -0.62, 0.0, 82], [0.85, 1.12, 0.3, 83], [1.8, 1.62, 0.05, 84]]) { sweep(g, curve([[a, 1.35, -0.2], [mix(a, b, 0.5), 1.72 + c * 0.4, -0.2], [b, 1.88 + c * 0.3, -0.2]], 4), RIB(0.12, 0.16), ST); broken(g, [b, 1.88 + c * 0.3, -0.2], [0.09, 0.09, 0.1], h, { tris: 26 }); }
    both((s) => needle(g, [s * (s < 0 ? 3.05 : 3.1), 0.2, 0.36], 0.17, 1.25, { crockets: 2 })); for (const x of [-0.98, 1.24]) needle(g, [x, 0.2, 0.42], 0.15, 0.95, { crockets: 1 });
  }, { origin: 'base', reach: 0.8, deep: 0.5 });
}

function thrones(make) {
  make('stair', 'stairThrones', (g) => {
    g.box([0, 0.1, 0], [4.8, 0.2, 1.4], { ...ST, bevel: 0.035, cuts: 4 }).box([0, 0.27, -0.06], [4.5, 0.14, 1.2], { ...ST, tile: 'veined', bevel: 0.03, cuts: 3 }).box([0, 0.345, -0.06], [4.4, 0.02, 1.12], { ...GOLD, bevel: 0.006 });
    const cut = [[0.03, 0], [-0.05, 0.5], [0.04, 0.85], [-0.03, 1.25], [0.05, 1.6], [0.0, 2.1]]; // the line it split along
    // one side of a high back: half a pointed frame, half a leather panel, half the tracery above it
    const half = (s, w, sp, lean, split) => { const top = pointed(w, sp, lean)(0.5)[1], Y0 = 0.35, A = times(9, (i) => pointed(w, sp, lean)(s < 0 ? i / 16 : 1 - i / 16)).map(([x, y]) => [x, y, 0]); sweep(g, [[s * w, Y0, 0], [s * w, mix(Y0, sp, 0.6), 0], ...A], RIB(0.11, 0.17), { ...ST }); sweep(g, [[s * (w - 0.075), Y0, 0], [s * (w - 0.075), sp, 0], ...A.slice(1).map(([x, y]) => [x * (1 - 0.075 / w), y - 0.07, 0])], SQUARE(0.025, 0.11), { ...GOLD, cap: false });
      const line = split ? cut.filter(([, y]) => y < sp - 0.6).map(([x, y]) => [x * 1.0, y + 0.62]) : [[0, 0.62], [0, sp]], inner = line.map(([x, y]) => [x + s * 0.012, y]); plate(g, [...inner, [s * (w - 0.1), sp - 0.02], [s * (w - 0.1), 0.62]], -0.045, 0.005, { tile: 'leather', T: 0.8, bevel: 0.008 });
      sweep(g, [[s * w, sp + 0.03, 0], [s * 0.03, sp + 0.03, 0]], RIB(0.07, 0.11), { ...ST, cap: split }); const c = [0, mix(sp, top, 0.44)], r = (top - sp) * 0.25; sweep(g, arc(r, s > 0 ? 0.06 : -0.06, s * (PI - 0.06), 9, c), RIB(0.05, 0.08), { ...ST, tile: 'oldbrass' }); sweep(g, [[s * r, c[1], 0], [s * w * 0.78, c[1] + 0.02, 0]], RIB(0.045, 0.07), { ...ST, cap: false });
      if (split) for (const [x, y] of line.slice(1)) broken(g, [x + s * 0.03, y, -0.01], [0.05, 0.13, 0.045], 101 + Math.round(y * 10), { tris: 18 }); };
    const stall = (x, w, sp, lean, tip, split) => {
      g.at({ p: [x, 0, 0] }, () => {
        // the seat, empty, its cushion still dented; arms that end in small curled heads
        g.box([0, 0.56, 0.0], [w * 2 - 0.08, 0.44, 0.72], { ...OAK, bevel: 0.025 }).box([0, 0.8, 0.03], [w * 2, 0.06, 0.8], { ...GOLD, bevel: 0.015 }); skin(g, 6, 8, (i, j) => { const u = (j / 7) * 2 - 1, v = (i / 5) * 2 - 1, e = Math.min(1, 2.6 * (1 - max(abs(u), abs(v)))); return [u * (w - 0.08), 0.83 + 0.075 * e - 0.045 * Math.exp(-(u * u + v * v) * 4), 0.05 + v * 0.35]; }, { tile: 'leather', T: 0.7, out: () => [0, 1, 0], c: 1.2 });
        both((s) => { g.at({ p: [s * (w - 0.01), 0, 0], r: [0, -PI / 2, 0] }, () => plate(g, [[0.44, 0.35], [0.4, 0.72], [0.47, 0.95], [0.42, 1.1], [0.26, 1.12], [0.0, 1.05], [-0.36, 1.2], [-0.4, 0.35]], -0.045, 0.045, { ...OAK, bevel: 0.014 })); g.at({ p: [s * (w - 0.01), 1.05, 0.4], r: [0, 0, PI / 2] }, () => g.lathe([[0, -0.075], [0.055, -0.07], [0.075, -0.03], [0.075, 0.03], [0.055, 0.07], [0, 0.075]], { n: 9, ...GOLD })); });
        // front of the box: three pointed lights cut in
        for (const dx of [-0.5, 0, 0.5]) sweep(g, [[dx * w * 1.1 - 0.12, 0.4, 0.365], ...times(7, (i) => [...pointed(0.12, 0.56, 0.5, dx * w * 1.1)(i / 6).slice(0, 2), 0.365]), [dx * w * 1.1 + 0.12, 0.4, 0.365]], RIB(0.028, 0.035), GOLD);
      });
      for (const s of [-1, 1]) g.at({ p: [x + (split ? s * 0.035 : 0), 0.36, -0.42], r: [-0.035, 0, split ? -s * 0.062 : tip] }, () => g.at({ p: [0, -0.36, 0] }, () => { half(s, w, sp, lean, split); needle(g, [s * w, sp - 0.05, 0], 0.11, 0.62, { crockets: 1 }); }));
      if (!split) g.at({ p: [x, 0.36, -0.42], r: [-0.035, 0, tip] }, () => needle(g, [0, pointed(w, sp, lean)(0.5)[1] - 0.4, 0], 0.09, 0.32, { crockets: 0 }));
    };
    stall(-1.62, 0.5, 1.92, 0.7, 0.085, false); stall(0, 0.58, 2.08, 0.62, 0, true); stall(1.62, 0.5, 1.72, 0.7, -0.1, false);
    // a few leaves of ivory-coloured stone where the two halves let go
    for (const [x, z, r, h] of [[0.12, 0.52, 0.06, 111], [-0.2, 0.46, 0.045, 112], [0.9, 0.4, 0.05, 113]]) broken(g, [x, 0.355 + r * 0.5, z], [r, r * 0.7, r], h, { tris: 22 });
  }, { origin: 'base', reach: 0.5, deep: 0.55 });
}

export const STAIR_D = [lectern, beat, bell, tongue, mirror, frames, drum, keys, voices, thrones];
