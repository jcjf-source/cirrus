// The Bell Without a Tongue, after concept-art/bosses/roster/04_choir_stair/14_*.jpg: bronze gone green, saints about it, and its own tongue on a chain
// outside. Run tools/night.py clapper first.
import { studio, sculpted, curve, torn, fro, loft, capsule, ball, block, thorn, outline, line, step, mix, bump, clamp, max, min, abs, hypot, sin, cos, atan2, PI, SIDES } from './night.mjs';

const S = studio('clapper'), { form, add, cloth, tube, chain, strip, raw, beads, W, rig, axis, lathe, ring, relief } = S;
const BELL = [[0, 585], [60, 572], [200, 488], [330, 402], [450, 368], [600, 360], [740, 342], [800, 300], [870, 200], [905, 6]], TIP = 905, TURN = 1.25, SEEN = 1.08;
const A = axis([60, 1190, 60], [-140, 300, -40]), out = (s) => line(BELL, s), up = (f, o) => A.form(f, o);
const across = (a) => { const b = abs(a) < SEEN ? a : Math.sign(a) * (2 * SEEN - abs(a)); return b / (2 * TURN) + 0.5; };

function make() {
  const high = relief('bell', 7), TOP = 742, jag = (a) => 60 * bump(a - 0.62, 0.07) + 26 * bump(a + 0.33, 0.05) + 40 * bump(a - 2.4, 0.09) + 34 * bump(a + 1.9, 0.08) + 9 * torn(fro(a / PI) * 0.5, 17, 5),
    wall = (u, a, d = 0) => { const s = mix(TOP, jag(a), u); return [out(s) + d, s]; }, put = ([r, s], a) => A.to(r * sin(a), s, r * cos(a));
  cloth({ name: 'bell', of: 'bell', nu: 58, na: 136, facing: -1, P: (u, a) => { const [r, s] = wall(u, a); return put([r + 30 * (high(across(a), clamp(1 - s / TIP)) - 0.35) * step(0, 0.03, u) * step(1, 0.97, u), s], a); }, uv: (u, a) => [across(a), 1 - wall(u, a)[1] / TIP], bone: () => ({ chest: 1 }) });
  cloth({ name: 'lip', of: 'bronze', nu: 1, na: 136, facing: -1, P: (u, a) => put(wall(1, a, -44 * u), a), bone: () => ({ chest: 1 }) });
  cloth({ name: 'inside', of: 'inner', nu: 12, na: 48, P: (u, a) => put(wall(1 - 0.95 * u, a, -44), a), bone: () => ({ chest: 1 }) });
  lathe('black', A, [[700, 310], [720, 1]], 'chest', { na: 24 });
  for (const [s, r, d] of [[14, 10, 2], [214, 9, 4], [262, 6, 2], [640, 8, 4], [TOP, 13, 0]]) ring('gold', A, s, out(s) + d, r, 'chest', { n: 72 });

  /* ---------- its head, and the loops it hung by ---------- */
  add({ name: 'dome', box: [-540, 260, 250, 580, -420, 360], cell: 9, tris: 1500, skin: 'chest', of: 'bronze', prims: [up((x, s, z) => max(hypot(x, z) - line([[700, 338], [742, 336], [800, 296], [850, 232], [858, 238], [872, 236], [880, 210], [905, 150], [915, 90], [930, 80]], s), 720 - s, s - 925) * 0.6)] });
  beads('gold', Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * 2 * PI; return A.to(270 * sin(a), 834, 270 * cos(a)); }), 9, 'chest', 44);
  const loops = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 2 * PI + 0.2, c = [sin(a), cos(a)], q = (r, s) => [r * c[0], s, r * c[1]], P = curve([q(186, 880), q(204, 960), q(160, 1040), q(60, 1070), q(24, 1010), q(20, 900)], 5);
    loops.push(up((x, s, z) => { const w = x * c[1] - z * c[0], r = x * c[0] + z * c[1]; let d = 1e9; for (let j = 1; j < P.length; j++) { const A = [P[j - 1][0] * c[0] + P[j - 1][2] * c[1], P[j - 1][1]], B = [P[j][0] * c[0] + P[j][2] * c[1], P[j][1]], u = [B[0] - A[0], B[1] - A[1]], t = clamp(((r - A[0]) * u[0] + (s - A[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2)); d = min(d, hypot(r - A[0] - u[0] * t, s - A[1] - u[1] * t)); } return max(d - 17, abs(w) - 24, -4 + 0) * 0.85; }));
  }
  add({ name: 'loops', box: [-440, 60, 90, 420, -300, 200], cell: 6, tris: 2400, skin: 'head', of: 'handle', prims: [...loops, up(ball(0, 1010, 0, 40, 70, 40))] });

  /* ---------- angels in white stone, holding on ---------- */
  const angel = (a0, s0, k, flip) => {
    const R = out(s0) + 26, o = A.to(R * sin(a0), s0, R * cos(a0)), top = A.to((out(s0 + 260 * k) + 40) * sin(a0), s0 + 260 * k, (out(s0 + 260 * k) + 40) * cos(a0));
    // x along the wall, y up it, z off it
    const Y = top.map((v, i) => v - o[i]), l = hypot(...Y), y1 = Y.map((v) => v / l), e = A.to(sin(a0), 0, cos(a0)).map((v, i) => v - A.to(0, 0, 0)[i]), dt = e.reduce((t, v, i) => t + v * y1[i], 0), z0 = e.map((v, i) => v - y1[i] * dt), zl = hypot(...z0), Z = z0.map((v) => v / zl), X = [y1[1] * Z[2] - y1[2] * Z[1], y1[2] * Z[0] - y1[0] * Z[2], y1[0] * Z[1] - y1[1] * Z[0]].map((v) => v * flip),
      f = (g, q = {}) => form((x, y, z) => { const p = [x - o[0], y - o[1], z - o[2]], d = (V) => (p[0] * V[0] + p[1] * V[1] + p[2] * V[2]) / k; return g(d(X), d(y1), d(Z)) * k; }, { ...W, ...q }),
      pl = (x, y, z) => o.map((v, i) => v + (X[i] * x + y1[i] * y + Z[i] * z) * k), r = 260 * k, c = pl(0, 130, 0);
    add({ name: 'angel', box: [c[0] - r, c[0] + r, c[1] - r, c[1] + r, c[2] - r, c[2] + r], cell: 4.2, tris: 2300, skin: 'chest', of: 'marble', prims: [
      // a robe that blows to one side, chest, head, hair, arms that pray
      f((x, y, z) => { const t = clamp((150 - y) / 210), cx = -34 * t * t, w = mix(20, 58, t ** 0.8), a = atan2(x - cx, z - 6); return max(hypot((x - cx) * 0.92, (z - 6) * 1.15) - w - 4.5 * t * cos(a * 9 + y * 0.03) - 3 * t * cos(a * 15), y - 150, -62 - y - 10 * cos(a * 5)) * 0.62; }),
      f(ball(2, 162, 10, 25, 34, 19), { k: 0.01 }), f(capsule([4, 190, 12], [6, 208, 14], 9), { k: 0.006 }), f(ball(8, 228, 18, 16, 20, 18)), f(ball(4, 236, 8, 19, 20, 19), { k: 0.006 }), f(ball(-8, 212, -2, 11, 22, 11), { k: 0.008 }),
      f(capsule([26, 178, 14], [38, 140, 34], 10, 8), { k: 0.006 }), f(capsule([38, 140, 34], [10, 166, 52], 8, 6)), f(capsule([-22, 178, 14], [-26, 138, 36], 10, 8), { k: 0.006 }), f(capsule([-26, 138, 36], [4, 166, 52], 8, 6)), f(ball(8, 176, 54, 8, 15, 8)),
    ] });
    // two wings of three rows of feathers
    for (const s of SIDES) add({ name: 'wing', box: [c[0] - r, c[0] + r, c[1] - r - 60, c[1] + r, c[2] - r, c[2] + r], cell: 4, tris: 1100, skin: 'chest', of: 'marble', prims: [
      f(capsule([s * 12, 176, -8], [s * 66, 250, -4], 12, 11)), f(capsule([s * 66, 250, -4], [s * 104, 262, 6], 11, 7)),
      ...Array.from({ length: 9 }, (_, i) => { const t = i / 8, b = [s * mix(22, 108, t), mix(186, 262, step(0, 0.75, t)), 0], an = mix(-0.15, 1.05, t), L = mix(92, 128, t); return f((x, y, z) => { const dx = x - b[0], dy = y - b[1], v = (s * dx * sin(an) - dy * cos(an)) / L, w = s * dx * cos(an) + dy * sin(an), q = clamp(v), W0 = 13 * Math.sqrt(max(0.02, 1 - q ** 4)); return max(hypot(w / W0, max(0, -v, v - 1) * 8) - 1, (abs(z - 6 * q - 2 * (i % 2)) - 4.5) / 9) * 7; }); }),
    ] });
  };
  angel(-0.62, 398, 0.98, 1); angel(1.02, 408, 1.02, -1); angel(2.5, 400, 1, 1); angel(-2.2, 400, 1, -1);

  /* ---------- the chains it was bound with ---------- */
  const about = (a, s, d = 26) => A.to((out(s) + d) * sin(a), s, (out(s) + d) * cos(a)), wind = (a0, a1, s0, s1, sag, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return about(mix(a0, a1, t), mix(s0, s1, t) - sag * 4 * t * (1 - t)); });
  chain('gold', wind(-1.15, 1.2, 470, 610, 90), 24, 'chest', { th: 8 });
  chain('gold', wind(1.2, 4.4, 610, 300, 40), 24, 'chest', { th: 8 });
  chain('gold', wind(0.75, -1.05, 800, 270, 20), 24, 'chest', { th: 8 }); // its loose end hangs (js/boss_stair.js)

  /* ---------- its tongue: a hammer with two heads ---------- */
  const H = axis([60 - 215, 1500 + 62, 90 + 20], [60 + 215, 1500 - 62, 90 - 20]), L = 440, h = (f, o) => H.form(f, o);
  add({ name: 'hammer', box: [-230, 350, 1360, 1660, -90, 270], cell: 6, tris: 3600, skin: 'tg', of: 'iron', prims: [h((x, y, z) => { const a = atan2(x, z), e = abs(y - L / 2), r = line([[0, 70], [60, 72], [104, 84], [122, 86], [126, 100], [200, 104], [216, 96], [224, 74]], e); return max(hypot(x, z) - r - 2.4 * cos(a * 5 + e * 0.03) - 2 * sin(y * 0.05 + a * 3), e - 222) * 0.7; })] });
  for (const y of [L / 2 - 66, L / 2 + 66]) {
    lathe('gold', H, [[y - 22, 72], [y - 20, 86], [y + 20, 86], [y + 22, 72]], 'tg', { na: 28 });
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI + y; tube('gold', [H.to(84 * sin(a), y, 84 * cos(a)), H.to(134 * sin(a), y, 134 * cos(a))], [15, 0.8], 'tg', { k: 5 }); }
    for (const d of [-22, 22]) ring('gold', H, y + d, 80, 6, 'tg', { n: 28, k: 5 });
  }
  // what it hangs by, and the last links of another chain
  const eye = (c, r, t) => raw('iron', (m) => m.tube(Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * 2 * PI; return S.at(c[0] + r * cos(a), c[1] + r * sin(a), c[2]); }), t * S.K, 6, 0x808080, [[rig.BONES.tg, 1]], true));
  eye([60, 1400, 90], 32, 11);
  chain('iron', curve([[110, 1585, 90], [150, 1626, 110], [230, 1636, 140], [310, 1610, 170]], 4), 19, 'tg', { th: 6 });
  // it struck something not long ago
  for (const [y, a] of [[8, 0.6], [L - 8, -0.5]]) for (const o of [[1, 0, 0.2], [0, 0, 1]]) { const p = H.to(50 * sin(a), y, 50 * cos(a)), d = y > 100 ? 1 : -1; strip('flame', [p, [p[0] + d * 40, p[1] - 70, p[2]], [p[0] + d * 50, p[1] - 160, p[2]]], 96, o, 'tg'); }
  return S.parts;
}
await sculpted(import.meta.url, 'clapper', { main: make });
