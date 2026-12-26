// The Condemned Man's Answer, after the sword in concept-art/hero/turnaround_set_condemned.jpg: a headsman's slab with a cleaver's end, wound
// in chain and barbed wire, gold let into its foot. Sculpted in the painting's own pixels, a thousandth of a metre each, and drawn out from
// there to the size of his others. Nobody painted its side or its back: both faces are the one there is. Run tools/gear.py answer first.
import { sculptField, reader, maps, finish, save, Raw, clamp, step, mix, line, max, min, abs, hypot, sin, cos, atan2, PI, capsule, ball, links, hangs, insetOf } from './gear.mjs';

const U = 0.001, X0 = 2471, Y0 = 1069, see = reader('answer'), rows = maps('answer').blade,
  form = (f, o = {}) => sculptField((x, y, z) => f(x / U + X0, Y0 - y / U, z / U) * U, o),
  part = ({ mid: [x, y, z = 0], reach, cell = 3, ...o }) => ({ cell: cell * U, span: (reach + 4 * cell) * U, center: [(x - X0) * U, (Y0 - y) * U, z * U], slack: 4 * cell * U, tris: 400, art: (a, b) => ({ f: [a / U + X0, Y0 - b / U] }), ...o });
const gold = (x, y) => { if (y < 780) return 0; const [r, g, b] = see('front', x, y); return step(0.45, 0.65, (r - b) / max(r, 0.01)) * step(0.2, 0.4, 0.3 * r + 0.59 * g + 0.11 * b); };

/* ---------- the blade ---------- */
const TOP = 229, within = insetOf(rows.map((r, k) => { const Q = r.filter((p) => p[0] > 252 && (p[0] < 395 || p[0] > 560 || !k) && !(p[0] > 575 && p[0] < 760) && p[0] < 800); return [[X0, TOP], [k ? 2512 : 2430, 233], [k ? 2550 : 2392, 246], ...Q.map(([y, x]) => [clamp(x, y > 330 ? 2368 : 0, y > 330 ? 2574 : 9999), y]), [k ? 2577 : 2366, 1040]]; }), { x: 2320, y: 222, w: 302, h: 810 }, TOP),
  HALF = 19, BEVEL = 44,
  // the plate at its foot, a gable with a stud in it
  gable = (x, y) => min(1022 - y, (y - 964 - 1.02 * abs(x - X0)) * 0.7),
  steel = (x, y) => { const d = within(x, y); return max(2, HALF * min(1, 0.04 + max(0, d) / BEVEL) + 3 * gold(x, y) * step(4, 10, d) + 4 * step(-1, 2, gable(x, y))); };
const blade = part({ name: 'blade', mid: [X0, 625], reach: 410, cell: 2.6, tris: 4200, map: { k: [1.9, 2.6, 1.8], o: [0, -0.0374, 0] }, prims: [form((x, y, z) => max((abs(z) - steel(x, y)) * 0.8, -within(x, y), y - 1030)), form((x, y, z) => ball(X0, 999, HALF + 3, 7.5, 7.5, 7)(x, y, abs(z)))] });
// from the painting to where that is on the finished blade, up off the steel
const put = ([x, y], s = 1, up = 5) => [(x - X0) * U * 1.9, (Y0 - y) * U * 2.6 - 0.0374, s * (steel(clamp(x, 2372, 2570), y) + up) * U * 1.8];

/* ---------- the guard and the hilt ---------- */
const guardMap = { k: [1.9, 1.9, 1.9], o: [0, 0.0144, 0] };
const hilt = [
  part({ name: 'guard', mid: [X0, 1060], reach: 145, cell: 2.4, tris: 1500, map: guardMap, art: (a, b) => ({ f: [clamp(a / U + X0, 2340, 2596), Y0 - b / U] }), prims: [ // its ends are in a red light
    form((x, y, z) => { const a = abs(x - X0) - 139, b = abs(y - 1060) - 34, c = abs(z) - 31, r = 5, e = hypot(max(a + r, 0), max(b + r, 0), max(c + r, 0)) + min(max(a, b, c) + r, 0) - r, nick = max(hypot((x - 2387) * 1.2, y - 1096) - 13, abs(x - 2387 - (1094 - y) * 0.3) - 6); return max(e, -nick, (abs(x - X0) + abs(y - 1060) - 167) * 0.7); }),
    ...[2360, 2412, 2470, 2526, 2575].map((x) => form((a, y, z) => ball(x, 1057, 31, 9, 9, 7.5)(a, y, abs(z)))),
  ] }),
  part({ name: 'collar', mid: [X0, 1104], reach: 40, cell: 2, tris: 260, map: guardMap, prims: [form((x, y, z) => max(hypot(x - X0, z) - 33 + 3 * step(4, 0, abs(y - 1105)), abs(y - 1104) - 12))] }),
  // rags bound round and round
  part({ name: 'grip', mid: [X0, 1246], reach: 136, cell: 2.4, tris: 1500, map: { k: [1.34, 2.08, 1.34], o: [0, 0.0257, 0] }, prims: [form((x, y, z) => { const a = atan2(x - X0, z), t = (y - 1112) / 29 + a / (2 * PI), f = t - Math.floor(t); return max(hypot(x - X0, z) - 21.5 - 3.6 * f + 2 * step(0.9, 1, f), 1108 - y, y - 1384) * 0.8; })] }),
  part({ name: 'pommel', mid: [X0, 1410], reach: 52, cell: 2.4, tris: 420, map: { k: [1.9, 2, 1.9] }, art: (a, b) => ({ f: [X0 - abs(a) / U, Y0 - b / U] }), prims: [form((x, y, z) => { const a = atan2(x - X0, z), q = PI / 3, r = hypot(x - X0, z) * cos(((((a + q / 2) % q) + q) % q) - q / 2); return max((r - line([[1376, 31], [1420, 42], [1446, 23]], y)) * 0.85, 1376 - y, y - 1446); })] }),
];

/* ---------- chain and barbed wire, over both faces ---------- */
const iron = (x, y, z, n) => ({ view: 'chain', f: [8, 3 + 46 * clamp(0.42 + 0.45 * n[1] + 0.25 * abs(n[2])) ** 1.3] }),
  along = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + hypot(...P[i].map((v, k) => v - P[i - 1][k]))); return [L.at(-1), (t) => { const s = clamp(t) * L.at(-1); let i = 1; while (i < P.length - 1 && L[i] < s) i++; const u = (s - L[i - 1]) / (L[i] - L[i - 1] || 1); return P[i].map((v, k) => mix(P[i - 1][k], v, u)); }]; },
  // on one face and back over the other. over: how far it stands off, where two cross
  loop = (Q, over = 6) => { const F = []; for (let i = 1; i < Q.length; i++) for (let j = 0; j < 4; j++) F.push([0, 1].map((k) => mix(Q[i - 1][k], Q[i][k], j / 4))); F.push(Q.at(-1)); return [1, -1].map((s) => F.map((p) => put(p, s, over))); };
const chains = (() => {
  const m = new Raw(false);
  for (const Q of [[[2584, 402], [2555, 432], [2510, 478], [2455, 518], [2400, 560], [2358, 592]], [[2358, 592], [2400, 622], [2460, 655], [2520, 684], [2570, 712], [2586, 738]], [[2356, 838], [2420, 872], [2480, 900], [2540, 926], [2588, 958]], [[2356, 965], [2400, 932], [2445, 906], [2500, 872], [2545, 845], [2586, 814]]])
    for (const P of loop(Q)) { const [l, f] = along(P), n = Math.round(l / 0.05); links(m, f, n, (l / n) * 1.06, 0.58, 0.17, 8); }
  // what is wound round the top of the grip
  links(m, (t) => [0.044 * sin(t * 2 * PI), -0.098 + 0.007 * sin(t * 2 * PI + 1), 0.044 * cos(t * 2 * PI)], 8, 0.036, 0.58, 0.18, 8);
  return { name: 'chains', raw: m.mesh, art: iron };
})();
const wire = (() => {
  const m = new Raw(false), Q = [[2354, 742], [2372, 724], [2420, 700], [2480, 668], [2530, 637], [2590, 608]];
  for (const P of loop(Q, 8)) { const [l, f] = along(P), n = 44; for (const o of [0, PI]) m.tube(Array.from({ length: n + 1 }, (_, i) => { const p = f(i / n), a = (i / n) * l * 95 + o; return [p[0] + 0.0045 * cos(a) * 0.5, p[1] + 0.0045 * cos(a), p[2] + 0.0045 * sin(a)]; }), 0.0048, 4, 0x888888); }
  for (const c of [[2420, 700], [2532, 636], [2515, 864]]) for (const s of [1, -1]) {
    const p = put(c, s, 9);
    for (const [x, y, z] of [[-0.6, 0.75, 0.35], [0.15, 1, 0.3], [0.65, -0.75, 0.35], [-0.1, -1, 0.3]]) { const h = hypot(x, y, z), at = (l) => [p[0] + (x / h) * l, p[1] + (y / h) * l, p[2] + (s * z * l) / h]; m.tube([at(-0.008), at(0.03), at(0.062)], [0.006, 0.0045, 0.0004], 5, 0x888888); }
    m.tube([-1, -0.3, 0.3, 1].map((t) => [p[0] + t * 0.017, p[1] + t * 0.011, p[2]]), 0.0115, 7, 0x888888);
  }
  return { name: 'wire', raw: m.mesh, art: iron };
})();
// a loose end of it, hung from the origin, its last link broken open
const loose = (() => { const m = new Raw(false), L = 0.3, k = 0.043; links(m, hangs([0, 0.006, 0], [0, -L, 0], 0), 7, k * 1.06, 0.58, 0.17, 8); const y = -L - 0.004; m.tube([[-0.013, -0.036], [-0.0145, -0.012], [-0.007, 0], [0.007, 0], [0.0145, -0.012], [0.013, -0.03]].map(([x, d]) => [x, y + d, 0]), 0.0072, 5, 0x888888); return { name: 'loose', raw: m.mesh, art: iron }; })();

const t = Date.now(), out = {};
for (const [k, parts] of [['main', [blade, ...hilt, chains, wire]], ['bell', [loose]]]) { const [o, M] = finish('answer', parts); out[k] = o; console.log(`answer.${k}: ${M.p.length / 3} vertices, ${M.i.length / 3} triangles`); }
// for what js/sword.js lays over it, as in tools/bellringer.mjs
const place = (p) => put(p, 1, 1).map((v) => +v.toFixed(4)), side = (y) => { const q = (s) => { let x = X0; while (within(x, y) > 0) x += s; return x; }; return [q(-1), q(1)]; };
out.edge = [1016, 700, 400, 330, 282, 262, 240, 231].map((y) => { const [l, r] = side(y); return [place([l, y])[1], place([l, y])[0], place([r, y])[0]]; });
out.cracks = [[[2455, 766], [2443, 782], [2430, 797], [2418, 813], [2408, 830]], [[2374, 402], [2400, 420], [2432, 440], [2470, 465]], [[2398, 332], [2425, 360], [2444, 378], [2462, 396]], [[2541, 556], [2512, 582], [2490, 602], [2470, 620]], [[2520, 757], [2526, 776], [2548, 788]]].map((c) => c.map(place));
out.hang = [[0.046, -0.1, 0]];
out.plain = [0.265, -0.05, 0.1, -0.75];
save('blade_answer', out, t);
