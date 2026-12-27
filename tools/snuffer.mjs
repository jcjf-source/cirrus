// The Snuffer, after concept-art/bosses/roster/03_thousand_lamps/11_*.jpg: a bell of iron with the last of a fire in it, on the four legs of a clockwork.
// Run tools/night.py snuffer first.
import { studio, sculpted, curve, torn, fro, loft, capsule, ball, block, thorn, line, step, mix, bump, clamp, max, min, abs, hypot, sin, cos, atan2, PI, SIDES } from './night.mjs';

const S = studio('snuffer'), { form, along, add, cloth, tube, chain, strip, raw, beads, long, W, rig, axis, lathe, ring, relief } = S;
const at0 = (b, y = 0) => { const f = rig.FRAMES[rig.BONES[b]]; return f.o.map((v, k) => v + f.y[k] * y * rig.K); };
// as it was painted: how far up from its rim, how far out
const CONE = [[0, 257], [40, 245], [120, 200], [200, 178], [300, 152], [420, 138], [500, 132], [590, 115], [630, 66], [650, 4]], TIP = 650, TURN = 1.2, SEEN = 1.06;
const A = axis([0, 1090, 170], [39, 492, -77]), out = (s) => line(CONE, s), up = (f, o) => A.form(f, o);
const across = (a) => { const b = abs(a) < SEEN ? a : Math.sign(a) * (2 * SEEN - abs(a)); return b / (2 * TURN) + 0.5; };

function make() {
  /* ---------- the bell ---------- */
  const high = relief('bell', 5), TOP = 520, jag = (a) => 6 - 34 * torn(fro(a / PI) * 0.5, 13, 3) ** 2 - 46 * bump(a - 0.35, 0.16) - 30 * bump(a + 0.9, 0.12) + 26,
    wall = (u, a, d = 0) => { const s = mix(TOP, 26 - jag(a), u), r = max(4, out(max(0, s)) - min(0, s) * 0.35 + d); return [r, s]; },
    put = ([r, s], a) => A.to(r * sin(a), s, r * cos(a));
  cloth({ name: 'bell', of: 'bell', nu: 44, na: 104, facing: -1, P: (u, a) => { const [r, s] = wall(u, a), v = 1 - s / TIP; return put([r + 11 * (high(across(a), clamp(v)) - 0.3) * step(0, 0.04, u) * step(1, 0.96, u), s], a); }, uv: (u, a) => [across(a), 1 - wall(u, a)[1] / TIP], bone: () => ({ head: 1 }) });
  cloth({ name: 'lip', of: 'iron', nu: 1, na: 104, facing: -1, P: (u, a) => put(wall(1, a, -15 * u), a), bone: () => ({ head: 1 }) });
  cloth({ name: 'inside', of: 'ember', nu: 10, na: 40, P: (u, a) => put(wall(1 - 0.62 * u, a, -15 - 10 * sin(u * 9 + a * 3) * u), a), bone: () => ({ head: 1 }) });
  cloth({ name: 'inside', of: 'ember', nu: 3, na: 24, P: (u, a) => { const [r, s] = wall(0.4, a, -14); return put([r * (1 - u) + 1, s + 60 * u], a); }, bone: () => ({ head: 1 }) });
  // a strap where the two ends of its story meet
  add({ name: 'strap', box: [-200, 200, 480, 1200, -330, 120], cell: 6, tris: 700, skin: 'head', of: 'brass', prims: [up((x, s, z) => max(abs(hypot(x, z) - out(s) - 4) - 8, abs(x) - 17 - 5 * bump(((s % 90) + 90) % 90 - 45, 16), z, 20 - s, s - TOP) * 0.85)] });
  for (const [s, r, d] of [[24, 7, 2], [150, 5, 3], [452, 6, 4], [TOP, 9, 4]]) ring('gold', A, s, out(s) + d, r, 'head', { n: 44, k: 5 });
  // what has run down out of it, and what still burns
  for (const [a, l, w] of [[0.1, 190, 9], [0.5, 120, 7], [-0.5, 90, 7], [-0.9, 140, 8], [1.2, 80, 6], [2, 110, 7], [2.9, 150, 8], [-2.1, 100, 7], [-1.5, 60, 6], [0.8, 70, 5]]) {
    const p = put(wall(0.97, a, -10), a);
    tube('black', [p, [p[0], p[1] + l * 0.3, p[2]], [p[0], p[1] + l * 0.7, p[2]], [p[0], p[1] + l * 0.9, p[2]], [p[0], p[1] + l, p[2]]], [w * 1.8, w, w * 0.6, w * 0.95, 1], 'head');
  }
  for (let i = 0; i < 7; i++) { const a = i * 2.399, r = 60 + 130 * abs(sin(i * 1.7)), p = (k, s) => A.to(r * k * sin(a), s, r * k * cos(a)), l = 60 + 120 * abs(sin(i * 3.1)); strip('flame', [p(1, 170), p(1.02, 70), p(1, -40), p(0.8, -l)], 130, [cos(a * 2.2), 0, sin(a * 2.2)], 'head'); }

  /* ---------- its crown ---------- */
  add({ name: 'gallery', box: [-150, 210, 370, 700, -260, 110], cell: 5, tris: 2200, skin: 'head', of: 'gold', prims: [
    // tracery between two rails
    up((x, s, z) => { const a = atan2(x, z), r = hypot(x, z), c = ((a / (2 * PI)) * 16 + 32) % 1 - 0.5, h = s - 556; return max(abs(r - 137) - 4.5, abs(h) - 26, 13 - hypot(c * 52, h * 0.9)) * 0.8; }),
    up((x, s, z) => hypot(hypot(x, z) - 139, s - 584) - 7),
  ] });
  add({ name: 'dome', box: [-150, 230, 290, 640, -290, 100], cell: 6, tris: 1300, skin: 'head', of: 'iron', prims: [up((x, s, z) => (hypot(x, z) - line([[500, 124], [560, 124], [600, 106], [635, 72], [660, 44], [676, 38], [700, 5]], s) - 2.5 * bump((atan2(x, z) * 4) % 1, 0.1)) * 0.6), up((x, s, z) => max(500 - s, s - 700, hypot(x, z) - 140) * 0.8, { sub: false, k: 0 })].slice(0, 1) });
  // pinnacles, each with its crockets, and struts that fly to the spire
  const pins = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 2 * PI + PI / 8, c = [sin(a), cos(a)], l = 150 + 40 * (i % 2), q = (r, s) => [r * c[0], s, r * c[1]];
    pins.push(up(capsule(q(140, 510), q(140, 600), 10, 9)), up(thorn(q(140, 596), q(140, 590 + l), 13)), up(ball(...q(140, 600), 15, 6, 15)));
    for (const s of [625, 655, 685]) pins.push(up(ball(...q(140, s), 14 - (s - 625) * 0.1, 4, 14 - (s - 625) * 0.1)));
    if (i % 2) pins.push(up(capsule(q(138, 640), q(92, 690), 6)), up(capsule(q(92, 690), q(34, 760), 6, 5)));
  }
  add({ name: 'pinnacles', box: [-170, 260, 230, 620, -360, 120], cell: 4.6, tris: 2800, skin: 'head', of: 'brass', prims: pins });
  add({ name: 'spire', box: [-20, 150, -30, 440, -330, -80], cell: 4.4, tris: 2400, skin: 'head', of: 'brass', prims: [
    up((x, s, z) => max(hypot(x, z) - line([[660, 34], [700, 25], [790, 20], [800, 28], [900, 13], [1100, 2]], s) - 3 * cos(atan2(x, z) * 6), 660 - s, s - 1090) * 0.75),
    ...[676, 742, 790, 880, 950, 1010].map((s, i) => up(ball(0, s, 0, 40 - i * 5, 8, 40 - i * 5))),
    ...[700, 910, 975].flatMap((s, j) => [0, 1, 2, 3].map((i) => { const a = (i * PI) / 2 + j, r = 46 - j * 11; return up(capsule([sin(a) * 14, s, cos(a) * 14], [sin(a) * r, s + 26 - 5 * j, cos(a) * r], 6 - j, 3)); })),
  ] });
  // an armillary about it, that turns
  const O = axis(A.to(0, 815, 0), A.to(0, 900, 0)), circle = (R, tilt, w, r) => raw('gold', (m) => m.tube(Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * 2 * PI, x = R * cos(a), z = R * sin(a); return S.at(...O.to(x * cos(w) - z * cos(tilt) * sin(w), z * sin(tilt), x * sin(w) + z * cos(tilt) * cos(w))); }), r * S.K, 5, 0x808080, [[rig.BONES.orb, 1]], true));
  circle(92, 0, 0, 5); circle(84, 1.2, 0.3, 4.5); circle(78, 1.3, 1.9, 4); circle(106, 0.4, 2.6, 4);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI; tube('gold', [O.to(90 * sin(a), 0, 90 * cos(a)), O.to(136 * sin(a), 0, 136 * cos(a))], [6, 0.8], 'orb', { k: 4 }); }

  // five faces look out from under it, asleep
  for (const a0 of [-0.06, 1.2, 2.45, -2.5, -1.3]) {
    const M = axis(A.to(sin(a0) * 146, 548, cos(a0) * 146), A.to(sin(a0) * 146, 478, cos(a0) * 146)), n = [sin(a0), 0, cos(a0)], oval = (x, y) => hypot(x / 44, y / 56), P = (x, y, h) => A.to(sin(a0) * (146 + h) + cos(a0) * x, 540 - y, cos(a0) * (146 + h) - sin(a0) * x), face = relief('face', 5);
    cloth({ name: 'face', of: 'face', nu: 12, na: 10, a0: -1, a1: 1, P: (u, a) => { const v = u * 2 - 1, k = max(abs(a), abs(v)) / (hypot(a, v) || 1), x = a * k, y = v * k, r = hypot(x, y); return P(x * 44, y * 56, 24 * Math.sqrt(max(0, 1 - r * r * 0.9)) + 14 * face(x / 2 + 0.5, y / 2 + 0.5) * step(1, 0.8, r)); }, uv: (u, a) => { const v = u * 2 - 1, k = max(abs(a), abs(v)) / (hypot(a, v) || 1); return [(a * k) / 2 + 0.5, (v * k) / 2 + 0.5]; }, bone: () => ({ head: 1 }) });
    raw('gold', (m) => m.tube(Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * 2 * PI; return S.at(...P(45 * sin(a), 57 * cos(a), 8)); }), 6.5 * S.K, 5, 0x808080, [[rig.BONES.head, 1]], true));
    for (const x of SIDES) tube('gold', curve([P(x * 6, 60, 10), P(x * 30, 78, 6), P(x * 40, 64, 4), P(x * 52, 78, 0)], 4), [...Array(13)].map((_, i) => 5.5 - i * 0.3), 'head', { k: 4 });
    tube('gold', [P(0, -60, 8), P(0, -92, 6)], [11, 1], 'head');
  }

  /* ---------- what carries it: a drum of wheels, and a yoke ---------- */
  const hx = (f, o) => form((x, y, z) => f(x, y - 800, z + 300), { ...W, ...o });
  add({ name: 'drum', box: [-170, 170, 640, 960, -460, -140], cell: 6.4, tris: 2000, skin: 'hips', of: 'hub', prims: [hx(ball(0, 0, 0, 132, 122, 126)), hx((x, y, z) => max(abs(hypot(y, z) - 118) - 14, abs(abs(x) - 62) - 13)), hx((x, y, z) => max(hypot(y, z) - 66, abs(x) - 142)), ...Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 2 * PI; return hx(ball(62, 134 * sin(a), 134 * cos(a), 8, 8, 8)); }), ...Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * 2 * PI; return hx(ball(-62, 134 * sin(a), 134 * cos(a), 8, 8, 8)); })] });
  const gear = (of, bone, c, R, n, w, spokes) => add({ name: 'gear', box: [c[0] - w - 6, c[0] + w + 6, c[1] - R - 14, c[1] + R + 14, c[2] - R - 14, c[2] + R + 14], cell: 4.4, tris: 640, skin: bone, of, prims: [form((X, Y, Z) => { const y = Y - c[1], z = Z - c[2], r = hypot(y, z), a = atan2(y, z), t = 8 * clamp(cos(a * n) * 2.4, -1, 1), rim = max(r - R - t, R * 0.74 - r), sp = max(r - R * 0.8, abs(((((a / (2 * PI)) * spokes) % 1) + 1.5) % 1 - 0.5) * ((2 * PI) / spokes) * r - R * 0.07); return max(min(rim, sp, r - R * 0.26), abs(X - c[0]) - w) * 0.8; }, W)] });
  for (const s of SIDES) {
    const b = s > 0 ? 'gl' : 'gr';
    gear('brass', b, [s * 156, 800, -300], 92, 16, 9, 6);
    gear('iron', 'hips', [s * 142, 690, -390], 50, 11, 8, 5);
    gear('brass', 'hips', [s * 150, 690, -222], 38, 9, 7, 4);
    add({ name: 'boss', box: [s * 170 - 40, s * 170 + 40, 760, 840, -340, -260], cell: 4.6, tris: 260, skin: b, of: 'gold', prims: [form(ball(s * 166, 800, -300, 16, 24, 24), W)] });
    // the yoke: over from the drum to its shoulders
    const N = A.to(s * 122, 540, 0), Y = curve([[s * 70, 730, -330], [s * 96, 600, -350], [s * 128, 480, -260], [N[0] + s * 26, N[1] - 6, N[2]]], 6);
    add({ name: 'yoke', box: [min(s * 40, s * 220), max(s * 40, s * 220), 400, 760, -400, 0], cell: 5.6, tris: 900, skin: 'neck', of: 'iron', prims: [...Y.slice(1).map((p, i) => form(capsule(Y[i], p, 19 - i * 0.3, 19 - i * 0.3), { ...W, k: 0.006 })), form(ball(...Y.at(-1), 28, 28, 28), W), form(ball(...Y[0], 34, 30, 34), W)] });
    beads('gold', Y.map(([x, y, z]) => [x + s * 19, y, z]), 5, 'neck', 34);
    tube('brass', curve([[s * 40, 700, -400], [s * 60, 560, -420], [s * 96, 470, -330], [s * 110, 520, -240]], 5), 7, 'neck');
    // chimneys
    const c = [s * 58, 560 - 30 * s, -420 - 20 * s], foot = [s * 40, 720, -370], C = axis(foot, c);
    lathe('hub', C, [[-20, 30], [0, 26], [C.l * 0.7, 20], [C.l * 0.72, 28], [C.l * 0.8, 28], [C.l * 0.82, 21], [C.l, 27], [C.l + 14, 32], [C.l + 14, 20], [C.l - 20, 18]], 'chest', { na: 14 });
    lathe('ember', C, [[C.l - 10, 19], [C.l - 6, 1]], 'chest', { na: 10 });
    // a beam, and the censer that hangs from it
    const cb = s > 0 ? 'ca' : 'cb', X = s * 215, G = axis([X, 1010, -330], [X, 1100, -330]);
    tube('iron', curve([[s * 60, 700, -350], [s * 140, 616, -345], [X, 632, -330]], 5), [...Array(11)].map((_, i) => 13 - i * 0.6), 'chest', { k: 6 });
    chain('iron', [[X, 644, -330], [X, 900, -330]], 11, cb, { th: 4, sides: 3, n: 7 });
    for (let i = 0; i < 3; i++) { const a = (i * 2 * PI) / 3; chain('brass', [[X, 900, -330], [X + 40 * sin(a), 1004, -330 + 40 * cos(a)]], 7, cb, { th: 2.6, sides: 3, n: 5 }); }
    lathe('brass', G, [[-46, 1], [-42, 9], [-24, 26], [-4, 40], [0, 47], [6, 42]], cb, { na: 18, facing: -1 });
    lathe('ember', G, [[6, 38], [16, 38]], cb, { na: 14, facing: -1 });
    lathe('brass', G, [[16, 42], [22, 47], [50, 38], [70, 18], [78, 10], [84, 24], [90, 24], [94, 6], [110, 1]], cb, { na: 18, facing: -1 });
  }
  add({ name: 'collar', box: [-210, 260, 400, 680, -290, 130], cell: 6, tris: 1000, skin: 'head', of: 'iron', prims: [up((x, s, z) => max(abs(hypot(x, z) - 146) - 7, abs(s - 512) - 11)), ...SIDES.map((s) => up(capsule([s * 140, 540, 0], [s * 168, 540, 0], 20)))] });

  /* ---------- four legs ---------- */
  for (const n of ['FL', 'FR', 'BL', 'BR']) {
    const T = 'th' + n, H = 'sh' + n, F = 'ft' + n, lt = long(T), ls = long(H), s = n[1] === 'L' ? 1 : -1, back = n[0] === 'B', o = at0(F).map((v, i) => (i === 1 ? rig.floor - v / rig.K : v / rig.K)), kn = at0(H).map((v, i) => (i === 1 ? rig.floor - v / rig.K : v / rig.K)), hp = at0(T).map((v, i) => (i === 1 ? rig.floor - v / rig.K : v / rig.K)),
      TH = axis(hp, kn), SH = axis(kn, o), square = (a) => 1 / max(abs(cos(a)), abs(sin(a))) ** 0.75, uv = (u, a) => [fro(a / (PI / 2) + 0.5), u];
    lathe('upper', TH, [[lt * 0.94, 44], [lt * 0.8, 38], [lt * 0.5, 43], [lt * 0.2, 58], [0, 50]], T, { nu: 10, na: 16, r: square, uv });
    const mid = ls * 0.4;
    lathe('upper', SH, [[mid, 28], [mid * 0.7, 34], [mid * 0.4, 47], [20, 38]], H, { nu: 8, na: 16, r: square, uv: (u, a) => [fro(a / (PI / 2) + 0.5), 1 - u] });
    lathe('lower', SH, [[ls, 19], [ls * 0.9, 22], [ls * 0.7, 28], [mid + 60, 44], [mid + 20, 31]], H, { nu: 12, na: 16, r: square, uv: (u, a) => [fro(a / (PI / 2) + 0.5), 1 - u] });
    // a joint: two discs, a pin, and a fork
    const joint = (bone, c, r, tris) => add({ name: 'joint', box: [c[0] - r * 1.6, c[0] + r * 1.6, c[1] - r * 1.6, c[1] + r * 1.6, c[2] - r * 1.6, c[2] + r * 1.6], cell: 4.6, tris, skin: bone, of: 'iron', prims: [form(ball(c[0], c[1], c[2], r * 0.82, r * 0.9, r * 0.9), W), form((x, y, z) => max(abs(hypot(y - c[1], z - c[2]) - r * 0.8) - r * 0.17, abs(abs(x - c[0]) - r * 0.8) - r * 0.16), W), form((x, y, z) => max(hypot(y - c[1], z - c[2]) - r * 0.34, abs(x - c[0]) - r * 1.18), W)] });
    joint(T, hp, 62, 460); joint(H, kn, 62, 520); joint(H, SH.to(0, mid, 0), 44, 420); joint(F, o, 37, 340);
    for (const [c, r] of [[kn, 62], [SH.to(0, mid, 0), 44], [o, 37]]) for (const x of SIDES) raw('gold', (m) => m.tube(Array.from({ length: 11 }, (_, i) => { const a = (i / 11) * 2 * PI; return S.at(c[0] + x * r * 0.98, c[1] + r * 0.62 * sin(a), c[2] + r * 0.62 * cos(a)); }), r * 0.09 * S.K, 4, 0x808080, [[rig.BONES[c === o ? F : H], 1]], true));
    // a rod beside it that pushes, and a spur at its knee
    for (const x of SIDES) tube('brass', [SH.to(x * 30, 40, -34), SH.to(x * 26, mid - 20, -40)], [7, 7], H);
    tube('iron', curve([SH.to(0, mid + 30, -36), SH.to(0, mid + 130, -70), SH.to(0, ls * 0.8, -40)], 5), 6, H);
    add({ name: 'spur', box: [kn[0] - 90, kn[0] + 90, kn[1] - 170, kn[1] + 30, kn[2] - 110, kn[2] + 110], cell: 5, tris: 300, skin: H, of: 'brass', prims: [form(thorn([kn[0], kn[1] - 40, kn[2]], [kn[0] + s * 24, kn[1] - 150, kn[2] + (back ? -40 : 30)], 22), W), ...SIDES.map((z) => form(thorn([kn[0], kn[1] - 36, kn[2] + z * 24], [kn[0] + s * 10, kn[1] - 96, kn[2] + z * 62], 14), W))] });
    // claws
    const claw = [[0.25, 1.25, 1], [-0.75, 0.8, 0.8], [1.15, 0.8, 0.8], [PI, 0.62, 0.7]].map(([a, l, k]) => { const d = [sin(a), cos(a)], q = (r, y) => [o[0] + d[0] * r, y, o[2] + d[1] * r]; return [q(16, 1500), q(44 * l, 1560), q(66 * l, 1640), q(96 * l, 1697)].map((p, i) => [p, [20, 17, 13, 1.5][i] * k]); });
    add({ name: 'claws', box: [o[0] - 130, o[0] + 130, 1470, 1702, o[2] - 100, o[2] + 150], cell: 4.8, tris: 760, skin: F, of: 'iron', prims: [form(capsule(o, [o[0], 1548, o[2] + 6], 22, 24), W), ...claw.flatMap((c) => c.slice(1).map(([p, r], i) => form(capsule(c[i][0], p, c[i][1], r), { ...W, k: 0.004 })))] });
    ring('gold', axis([o[0], 1540, o[2]], [o[0], 1600, o[2]]), 0, 27, 5, F, { n: 16, k: 4 });
  }
  return S.parts;
}
await sculpted(import.meta.url, 'snuffer', { main: make });
