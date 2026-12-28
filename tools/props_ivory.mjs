// The Ivory Throne: one of those who knelt, and what he carried. After concept-art/realms/07_ivory_throne/option_b_verdict_court.jpg
import { PI, TAU, abs, add, cos, curve, hypot, max, min, mix, sin, unit } from './propkit.mjs';
import { Lump, SQUARE, both, ease, hoop, ring, rivet, skin, socket, sweep, times } from './propkit2.mjs';

const IV = { tile: 'ivory', T: 0.8 }, AU = { tile: 'gold', T: 0.4 };
// pale where it is rubbed, brown where nobody could reach to clean it
const BONE = (p, n) => { const k = 0.5 + 0.5 * n[1]; return [mix(0.8, 1.1, k), mix(0.74, 1.08, k), mix(0.66, 1.03, k)]; };
// one plate of his armour, by itself, so that where two meet there is an edge
const piece = (g, seed, work, { cell = 0.019, tris = 420, tile = 'ivory', look = BONE, T = 0.8 } = {}) => { const L = new Lump(seed); work(L); L.cast(g, { cell, tris, tile, look, T }); };
const trim = (g, P, r = 0.011) => ring(g, P, r, { n: 5, tile: 'gold', T: 0.3 });
// a gold edge about a limb at p, which runs along d
const cuff = (g, p, d, r, w = 0.012) => { const D = unit(d), X = unit([D[1], -D[0], 0.001 + D[2] * 0]), Y = [D[1] * X[2] - D[2] * X[1], D[2] * X[0] - D[0] * X[2], D[0] * X[1] - D[1] * X[0]]; trim(g, times(16, (i) => { const a = (i / 16) * TAU; return add(add(p, X, cos(a) * r), Y, sin(a) * r); }), w); };

function legs(g) {
  piece(g, 1401, (L) => L.blob([0, 0.6, -0.06], [0.2, 0.17, 0.17]).run([[0.1, 0.6, -0.02], [0.15, 0.585, 0.4]], 0.082).run([[-0.1, 0.58, -0.04], [-0.16, 0.16, 0.12]], 0.082).run([[0.16, 0.56, 0.44], [0.16, 0.1, 0.42]], 0.058), { tile: 'mail', tris: 700, T: 0.5, look: (p, n) => 0.8 + 0.3 * n[1] });
  // his left: the foot is flat, the knee is up
  piece(g, 1403, (L) => L.run([[0.12, 0.61, 0.1], [0.155, 0.6, 0.38]], (t) => mix(0.118, 0.092, t)), { tris: 420 }); cuff(g, [0.155, 0.6, 0.37], [0.1, 0, 1], 0.098);
  piece(g, 1405, (L) => L.run([[0.16, 0.5, 0.47], [0.165, 0.34, 0.45], [0.165, 0.13, 0.42]], (t) => 0.07 + 0.022 * sin(t * PI * 0.8) - 0.012 * t).run([[0.162, 0.48, 0.545], [0.165, 0.16, 0.49]], 0.014, 0.05), { tris: 480 }); cuff(g, [0.165, 0.14, 0.42], [0, 1, 0.12], 0.07);
  piece(g, 1407, (L) => L.blob([0.16, 0.595, 0.475], [0.1, 0.1, 0.095], 0.03).blob([0.16, 0.61, 0.56], [0.035, 0.06, 0.035], 0.05).blob([0.265, 0.58, 0.45], [0.022, 0.085, 0.08], 0.03), { tris: 480 }); trim(g, times(14, (i) => { const a = (i / 14) * TAU; return [0.284, 0.58 + sin(a) * 0.07, 0.45 + cos(a) * 0.065]; }), 0.009);
  const shoe = (seed, p, d, up) => { for (let k = 0; k < 3; k++) piece(g, seed + k, (L) => { const a = add(p, d, k * 0.085), b = add(p, d, k * 0.085 + 0.11); L.run([a, b], (t) => 0.066 - k * 0.009 - 0.007 * t, 0.02); if (up) L.cut([0, 0.012, 0], [0, -1, 0]); }, { tris: 170 }); };
  shoe(1411, [0.165, 0.055, 0.42], [0.06, -0.06, 1], true);
  // his right: the knee is on the stone, the toes are turned under
  piece(g, 1421, (L) => L.run([[-0.12, 0.54, -0.03], [-0.158, 0.24, 0.09]], (t) => mix(0.12, 0.092, t)), { tris: 420 }); cuff(g, [-0.156, 0.255, 0.085], [-0.1, -1, 0.4], 0.098);
  piece(g, 1423, (L) => L.blob([-0.165, 0.115, 0.15], [0.105, 0.105, 0.1], 0.03).blob([-0.165, 0.1, 0.235], [0.04, 0.05, 0.035], 0.05).blob([-0.27, 0.12, 0.13], [0.022, 0.08, 0.085], 0.03).cut([0, 0.006, 0], [0, -1, 0]), { tris: 460 }); trim(g, times(14, (i) => { const a = (i / 14) * TAU; return [-0.289, 0.12 + sin(a) * 0.066, 0.13 + cos(a) * 0.07]; }), 0.009);
  piece(g, 1425, (L) => L.run([[-0.165, 0.1, 0.02], [-0.165, 0.11, -0.16], [-0.165, 0.1, -0.36]], (t) => 0.07 + 0.026 * sin(t * PI * 0.9) - 0.01 * t).cut([0, 0.006, 0], [0, -1, 0]), { tris: 460 }); cuff(g, [-0.165, 0.1, -0.35], [0, 0, 1], 0.068);
  shoe(1431, [-0.165, 0.12, -0.42], [0, -0.55, -0.62], false);
}
// a skirt of hoops about his hips, each tucked under the one above
function faulds(g) {
  g.at({ p: [0, 0.79, -0.03], r: [0.2, 0, 0], s: [1, 1, 0.84] }, () => { for (let k = 3; k >= 0; k--) { const r = 0.212 + k * 0.026, y = -k * 0.052; g.lathe([[r + 0.004, y - 0.037], [r + 0.02, y - 0.035], [r + 0.02, y - 0.035], [r + 0.004, y + 0.03], [r - 0.012, y + 0.035]], { n: 26, ...IV, c: [1.04, 1.0, 0.94] }); trim(g, times(26, (i) => { const a = (i / 26) * TAU; return [sin(a) * (r + 0.02), y - 0.035, cos(a) * (r + 0.02)]; }), 0.007); } });
  // the belt, and crimson hanging from it before and behind
  g.at({ p: [0, 0.815, -0.02], r: [0.2, 0, 0], s: [1, 1, 0.84] }, () => { g.lathe([[0.2, -0.03], [0.222, -0.022], [0.222, 0.022], [0.19, 0.034]], { n: 24, tile: 'steel', T: 0.4 }); g.box([0, 0, 0.232], [0.1, 0.085, 0.03], { ...AU, bevel: 0.012 }); });
  const drop = (P, w, seed) => { const L = curve(P, 4), m = 6, at = (i, j) => { const u = (j / m) * 2 - 1, t = i / (L.length - 1), rag = i === L.length - 1 ? 0.045 * sin(j * 2.7 + seed) : 0; return [L[i][0] + u * w * (1 + 0.22 * t), L[i][1] - rag, L[i][2] + 0.016 * sin(u * 5 + seed) * t]; }; skin(g, L.length, m + 1, at, { tile: 'cloth', T: 0.7, thin: 1, out: (p) => [0, 0.4, p[2] > 0 ? 1 : -1] }); return at; };
  drop([[-0.02, 0.72, 0.225], [-0.025, 0.62, 0.27], [-0.03, 0.42, 0.29], [-0.03, 0.2, 0.32], [-0.03, 0.03, 0.37]], 0.075, 1);
}
function body(g) {
  // he is bent at the waist: everything from here up leans forward together
  g.at({ p: [0, 0.8, -0.03], r: [0.36, 0, 0] }, () => {
    piece(g, 1441, (L) => L.blob([0, 0.06, 0], [0.165, 0.16, 0.135], 0.06).blob([0, 0.28, 0.012], [0.232, 0.21, 0.172], 0.1).run([[0, 0.05, 0.13], [0, 0.26, 0.183], [0, 0.4, 0.12]], 0.022, 0.09).run([[0, 0.04, -0.13], [0, 0.26, -0.16], [0, 0.42, -0.1]], 0.02, 0.08, true).cut([0, -0.03, 0], [0, -1, 0]).cut([0, 0.44, 0], [0, 1, 0]), { tris: 1300, cell: 0.017 });
    // over it a breastplate, that stops short at the ribs and is brought to a point
    piece(g, 1445, (L) => L.blob([0, 0.285, 0.014], [0.25, 0.225, 0.19], 0.1).run([[0, 0.1, 0.16], [0, 0.27, 0.212], [0, 0.42, 0.13]], 0.016, 0.07).cut([0, 0.13, 0.15], [0.5, -1, 0.1]).cut([0, 0.13, 0.15], [-0.5, -1, 0.1]).cut([0, 0.12, 0], [0, -1, 0.15]).cut([0, 0.425, 0], [0, 1, 0]).blob([0.262, 0.31, 0.02], [0.075, 0.12, 0.1], 0.01, true).blob([-0.262, 0.31, 0.02], [0.075, 0.12, 0.1], 0.01, true), { tris: 1100, cell: 0.016 });
    // breast and back are two plates: a gold edge down either side and along the ribs
    both((s) => g.tube(curve([[s * 0.168, 0.03, 0.03], [s * 0.216, 0.13, 0.03]], 4), 0.011, { n: 5, ...AU })); for (const z of [1, -1]) g.tube(curve(times(9, (i) => { const u = i / 8 * 2 - 1; return [u * 0.21, 0.115 + 0.105 * abs(u) - (z > 0 ? 0 : 0.04 * abs(u)), z * (0.166 * Math.sqrt(max(0, 1 - u * u * 0.96)) + 0.006)]; }), 2), 0.01, { n: 5, ...AU });
    // on his back, where only those behind him ever saw it, the sun he knelt to
    g.at({ p: [0, 0.29, -0.166], r: [0.08, PI, 0] }, () => { trim(g, hoop(0.055, 0, 18, 'z'), 0.009); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, l = i % 2 ? 0.105 : 0.13; g.tube([[cos(a) * 0.068, sin(a) * 0.068, 0], [cos(a) * l, sin(a) * l, -0.012]], (t) => 0.011 * (1 - t) + 0.002, { n: 4, ...AU }); } });
    g.at({ p: [0, 0.4, 0.0], r: [0.16, 0, 0], s: [1, 1, 0.9] }, () => { for (let k = 0; k < 3; k++) { const r = 0.158 - k * 0.022, y = k * 0.034; g.lathe([[r - 0.01, y - 0.03], [r, y - 0.028], [r - 0.012, y + 0.032], [r - 0.012, y + 0.032], [r - 0.03, y + 0.032]], { n: 20, ...IV }); trim(g, times(20, (i) => { const a = (i / 20) * TAU; return [sin(a) * (r - 0.012), y + 0.032, cos(a) * (r - 0.012)]; }), 0.007); } });
  });
}
// a shoulder: a cap and three hoops under it, at p, its top towards tilt
const shoulder = (g, p, r, k = 1) => g.at({ p, r, s: k }, () => { for (let i = 3; i > 0; i--) { const R = 0.13 + 0.006 * i, y = -0.01 - i * 0.045; g.lathe([[R - 0.008, y - 0.03], [R + 0.013, y - 0.028], [R + 0.013, y - 0.028], [R, y + 0.034], [R - 0.02, y + 0.04]], { n: 18, ...IV }); trim(g, times(18, (q) => { const a = (q / 18) * TAU; return [sin(a) * (R + 0.013), y - 0.028, cos(a) * (R + 0.013)]; }), 0.0065); } g.lathe([[0.13, -0.05], [0.154, -0.045], [0.157, -0.02], [0.143, 0.045], [0.105, 0.098], [0.05, 0.127], [0, 0.134]], { n: 18, ...IV }); trim(g, times(18, (q) => { const a = (q / 18) * TAU; return [sin(a) * 0.158, -0.04, cos(a) * 0.158]; }), 0.012); g.at({ p: [0, 0.128, 0] }, () => g.lathe([[0.034, 0], [0.026, 0.014], [0, 0.026]], { n: 8, ...AU })); });
function hand(g, seed, p, along, down, side) { // along: the way the fingers go; down: the palm; side: the thumb's side
  piece(g, seed, (L) => { L.run([add(p, along, -0.035), add(p, along, 0.03)], 0.041, 0.04).run([add(add(p, along, -0.02), side, 0.026), add(add(p, along, 0.035), side, 0.03)], 0.026, 0.04).run([add(add(p, along, -0.02), side, -0.026), add(add(p, along, 0.03), side, -0.03)], 0.026, 0.04); for (let i = 0; i < 4; i++) { const o = add(p, side, (i - 1.5) * 0.026); L.run([add(o, along, 0.045), add(add(o, along, 0.085), down, 0.012), add(add(o, along, 0.1), down, 0.056)], 0.0145, 0.006); } L.run([add(p, side, 0.045), add(add(p, side, 0.066), along, 0.045), add(add(add(p, side, 0.06), along, 0.066), down, 0.03)], 0.016, 0.012); }, { cell: 0.0105, tris: 620, T: 0.5 });
}
function arm(g, seed, S, E, W, flare = 1) {
  const d = unit(W.map((v, k) => v - E[k])), u = unit(E.map((v, k) => v - S[k]));
  piece(g, seed, (L) => L.run([S, E, W], 0.058), { tile: 'mail', tris: 260, T: 0.5, look: (p, n) => 0.8 + 0.3 * n[1] }); piece(g, seed + 1, (L) => L.run([add(S, u, 0.1), add(E, u, -0.05)], 0.071), { tris: 240 }); cuff(g, add(E, u, -0.055), u, 0.072, 0.009);
  piece(g, seed + 2, (L) => L.run([add(E, d, 0.06), add(W, d, -0.03)], (t) => mix(0.069, 0.055, t)).run([add(W, d, -0.075), add(W, d, 0.0)], (t) => mix(0.055, 0.074, t) * flare, 0.02), { tris: 360 }); cuff(g, add(W, d, 0.012), d, 0.078 * flare, 0.009);
  piece(g, seed + 3, (L) => L.blob(E, [0.082, 0.082, 0.082], 0.02).blob(add(E, u, 0.055), [0.036, 0.036, 0.036], 0.06), { tris: 260 });
}
function helm(g) {
  g.at({ p: [0.02, 1.31, 0.27], r: [0.62, 0.12, 0.05] }, () => {
    // closed. The slit is there, and it is dark, and it is looking at the floor
    piece(g, 1461, (L) => { L.blob([0, 0.03, -0.01], [0.114, 0.142, 0.134], 0.03).blob([0, -0.045, 0.04], [0.092, 0.095, 0.105], 0.05).run([[0, 0.05, 0.12], [0, -0.03, 0.168], [0, -0.11, 0.13]], 0.02, 0.05); L.run([[-0.09, -0.12, -0.06], [0, -0.12, -0.13], [0.09, -0.12, -0.06]], 0.028, 0.06); both((s) => L.run([[s * 0.022, 0.012, 0.17], [s * 0.1, 0.022, 0.1]], 0.0105, 0.004, true)); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) L.blob([s * (0.03 + 0.012 * (i % 2)), -0.045 - i * 0.02, 0.145 - i * 0.004], 0.0085, 0.002, true); L.cut([0, -0.142, 0], [0, -1, 0]); }, { cell: 0.0085, tris: 2300, T: 0.5, look: (p, n) => { const c = BONE(p, n); return p[2] > 0.09 && n[2] < 0.1 && p[1] < 0.05 ? c.map((v) => v * 0.5) : c; } });
    both((s) => g.tube(curve([[s * 0.012, 0.01, 0.158], [s * 0.05, 0.015, 0.138], [s * 0.088, 0.021, 0.098]], 3), 0.0085, { n: 5, tile: 'steel', T: 0.4, c: 0.12, cap: true }));
    // a crest that has been worn low, a band, the hinge of his visor
    g.tube(curve([[0, 0.06, 0.135], [0, 0.15, 0.07], [0, 0.185, -0.02], [0, 0.13, -0.12], [0, 0.0, -0.152]], 4), (t) => 0.006 + 0.008 * sin(t * PI), { n: 6, ...AU }); trim(g, times(26, (i) => { const a = (i / 26) * TAU; return [sin(a) * 0.116, 0.052 + 0.012 * cos(a), -0.008 + cos(a) * 0.137]; }), 0.009); both((s) => { g.at({ p: [s * 0.112, 0.015, 0.01], r: [0, 0, -s * PI / 2] }, () => g.lathe([[0.03, -0.006], [0.028, 0.01], [0.012, 0.018], [0, 0.02]], { n: 10, ...AU })); });
    // the ring of thorns they were all given. His has lost some
    for (let i = 0; i < 11; i++) { const a = mix(-2.2, 2.2, i / 10); if (i === 2 || i === 7) continue; const p = [sin(a) * 0.112, 0.07, -0.008 + cos(a) * 0.13]; g.tube([p, add(p, [sin(a) * 0.022, 0.045, cos(a) * 0.022]), add(p, [sin(a) * 0.02, 0.09 + 0.03 * cos(a), cos(a) * 0.02])], (t) => 0.0105 * (1 - t) + 0.001, { n: 5, ...AU }); }
  });
}
// what hangs from his shoulders: down his back, over the leg behind him and out along the stone
function mantle(g) {
  const spine = curve([[0, 1.2, -0.02], [0, 1.17, -0.14], [0, 0.98, -0.25], [0, 0.74, -0.36], [0, 0.48, -0.47], [0, 0.26, -0.56], [0, 0.07, -0.68], [0, 0.028, -0.84], [0, 0.022, -0.98]], 3), n = spine.length, m = 18,
    at = (i, j) => { const t = i / (n - 1), u = (j / m) * 2 - 1, w = mix(0.2, 0.42, ease(0, 0.85, t)), p = spine[i], fold = sin(u * 9 + 0.7) * 0.03 * ease(0.08, 0.6, t) + sin(u * 17 + 2) * 0.012 * t, wrap = 0.13 * u * u * (1 - 0.75 * t), rag = i === n - 1 ? 0.03 * sin(j * 1.3) + 0.012 * sin(j * 3.1) : 0, low = ease(0.7, 0.86, t); return [u * w - 0.04 * t, max(0.012, p[1] + fold * low * 0.7 + (1 - low) * -0.03 * u * u), p[2] + wrap + fold * (1 - low) + rag]; };
  const front = (p, i) => [0, i / n > 0.66 ? 1 : 0.35, i / n > 0.66 ? -0.2 : -1], c = (i, j) => 0.86 + 0.24 * sin((j / m * 2 - 1) * 9 + 0.7) * min(1, i / 8);
  skin(g, n - 2, m + 1, at, { tile: 'cloth', T: 0.75, thin: 1, out: front, c }); skin(g, 3, m + 1, (i, j) => at(n - 3 + i, j), { uv: (i, j) => { const f = (j / m) * 1.9; return g.uv('hem', f > 1 ? 2 - f : f, i / 2); }, thin: 1, out: () => [0, 1, -0.2] });
  both((s) => g.at({ p: [s * 0.175, 1.2, 0.03], r: [-0.4, s * 0.5, 0] }, () => { g.lathe([[0, -0.012], [0.04, -0.008], [0.046, 0.004], [0.03, 0.022], [0, 0.028]], { n: 12, ...AU }); }));
}
function shield(g) {
  // As tall as he is, now. It stands on its foot, and it stands between him and the door
  g.at({ p: [0.6, 0, 0.5], r: [-0.1, 0.4, -0.05] }, () => {
    const W = 0.37, H = 1.3, top = (u) => H - 0.13 * abs(u) ** 1.7 + (abs(u) < 0.3 ? 0.05 * (1 - (abs(u) / 0.3) ** 2) : 0), foot = (u) => 0.13 * abs(u) ** 2.4, bow = (u, v) => -0.115 * u * u + 0.022 * Math.exp(-((u / 0.09) ** 2)), R = 17, C = 13, at = (d) => (i, j) => { const v = i / (R - 1), u = (j / (C - 1)) * 2 - 1; return [u * W * (1 - 0.1 * (1 - v) ** 2), mix(foot(u), top(u), v), bow(u, v) + d]; }, F = at(0), B = at(-0.045);
    skin(g, R, C, F, { uv: (i, j) => g.uv('blazon', j / (C - 1), 1 - i / (R - 1)), out: () => [0, 0, 1], c: 1.08 }); skin(g, R, C, B, { tile: 'oldivory', T: 0.7, out: () => [0, 0, -1] });
    // bound all round in gold, and studded
    const E = [...times(C, (j) => F(0, j)), ...times(R - 2, (i) => F(i + 1, C - 1)), ...times(C, (j) => F(R - 1, C - 1 - j)), ...times(R - 2, (i) => F(R - 2 - i, 0))].map(([x, y, z]) => [x, y, z - 0.022]); sweep(g, E, SQUARE(0.05, 0.078), { tile: 'gold', T: 0.4, up: [0, 0, 1], closed: true }); E.forEach((p, i) => { if (i % 4 === 2) rivet(g, add(p, [0, 0, 0.038]), [0, 0, 1], 0.014, 'gold'); });
    // the grip, the strap, the prop that keeps it up
    g.tube([[-0.17, 0.92, -0.075], [-0.1, 0.92, -0.15], [0.1, 0.92, -0.15], [0.17, 0.92, -0.075]], 0.016, { n: 6, tile: 'steel' }); both((s) => g.box([s * 0.2, 0.72, -0.1], [0.04, 0.98, 0.03], { tile: 'steel', T: 0.5, bevel: 0.008 }));
  });
}
function sword(g) { g.at({ p: [0.22, 0.74, 0.0], r: [1.0, -0.42, 0] }, () => { g.at({ r: [PI, 0, 0] }, () => g.lathe([[0.028, 0], [0.03, 0.03], [0.026, 0.6], [0.02, 0.76], [0, 0.8]], { n: 6, tile: 'steel', T: 0.4 }).lathe([[0.034, 0.0], [0.036, 0.05], [0.03, 0.06]], { n: 6, ...AU }).lathe([[0.024, 0.7], [0.026, 0.76], [0, 0.83]], { n: 6, ...AU })); g.tube(curve([[-0.13, 0.05, 0], [-0.06, 0.018, 0], [0.06, 0.018, 0], [0.13, 0.05, 0]], 3), 0.014, { n: 5, ...AU, cap: true }); g.lathe([[0.015, 0.02], [0.018, 0.1], [0.014, 0.19]], { n: 7, tile: 'cloth', T: 0.3 }); g.at({ p: [0, 0.21, 0] }, () => g.lathe([[0.012, -0.02], [0.032, 0], [0.026, 0.026], [0, 0.036]], { n: 8, ...AU })); }); }
export const IVORY = [(make) => make('ivory', 'ivoryKnight', (g) => g.at({ s: 1.4 }, () => { // the figure is built life size, and carved larger
  // The place he was given in the row: two steps, a line of gold between them, and it has cracked under his knee
  g.box([0.1, 0.1, -0.1], [2.34, 0.2, 2.72], { tile: 'stone', cuts: 3, bevel: 0.045 }).box([0.1, 0.225, -0.1], [2.16, 0.05, 2.54], { tile: 'gold', T: 0.7, bevel: 0.012, skip: '-y' }).box([0.1, 0.31, -0.1], [2.1, 0.14, 2.48], { tile: 'stone', cuts: 2, bevel: 0.035 });
  g.at({ p: [0, 0.378, -0.02], s: 1.5 }, () => {
    legs(g); faulds(g); body(g); mantle(g); helm(g); shield(g); sword(g);
    shoulder(g, [-0.285, 1.135, 0.1], [0.3, 0, 0.5]); shoulder(g, [0.285, 1.15, 0.12], [0.35, 0, -0.62]);
    // one arm lies along his knee, and the other is over the top of the shield
    arm(g, 1471, [-0.29, 1.1, 0.11], [-0.37, 0.84, 0.25], [-0.09, 0.735, 0.44]); hand(g, 1477, [-0.01, 0.725, 0.5], unit([0.82, -0.1, 0.42]), [0, -1, 0], unit([-0.42, 0.1, 0.82]));
    arm(g, 1481, [0.29, 1.11, 0.13], [0.53, 1.02, 0.17], [0.56, 1.255, 0.31]); hand(g, 1487, [0.555, 1.335, 0.37], unit([0.1, 0.22, 0.95]), unit([0.05, -0.95, 0.3]), unit([-0.95, 0.02, 0.1]));
  });
  socket(g, 'gaze', [0.02, 2.3, 0.55]); socket(g, 'dust', [0.1, 0.38, 0.3]);
}), { origin: 'base', reach: 0.59, deep: 0.77, rays: 36 })];
