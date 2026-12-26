// The Fountain Mason of the Halcyon Shelf, after his turnaround: a giant of mended marble in a leather apron, a carved block roped to his left shoulder,
// brass valves in his right one, a fluted column for a sleeve and a lance that throws water.
// Run tools/locals.py mason first. Writes js/mesh/foe_mason.js.
import { sculptLocal, Raw, rock, pipe, curve, loft, line, step, mix, clamp, bump, smin, smax, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, LR } from './locals.mjs';

function make({ rig, K, lum, form, along, trim, part, raw, cloth, chain, hand, foot, lathe, bar, hoop }) {
  const main = [], add = (o) => main.push(part(o)), two = (a, b, t) => ({ [a]: 1 - t, [b]: t });
  const C = rig.front, B = rig.back, same = (view, f, more) => ({ f, view, s: f, sv: view, b: f, bv: view, ...more });
  const stone = (x, y, z, n) => { const a = abs(n[1]) > 0.6 ? [x, z - 1250] : abs(n[0]) > 0.6 ? [z - 1250, y] : [x, y], w = (v) => { const t = (((v + 125) % 500) + 500) % 500; return (t > 250 ? 500 - t : t) - 125; }; return same('stone', a.map(w)); };

  /* ---------- the block. s: along it from its broken end, t: down it, q: across, away from his head (as in tools/locals.py) ---------- */
  const O = [115, 240, 1020], unit = (v) => v.map((e) => e / hypot(...v)), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], A = unit([175, 125, 500]), R0 = [1, 0.225, 0],
    Q = unit(R0.map((v, i) => v - dot(R0, A) * A[i])), D = [A[1] * Q[2] - A[2] * Q[1], A[2] * Q[0] - A[0] * Q[2], A[0] * Q[1] - A[1] * Q[0]],
    stq = (x, y, z) => { const p = [x - O[0], y - O[1], z - O[2]]; return [dot(p, A), dot(p, D), dot(p, Q)]; },
    // its mouldings, from the top down: how far they stand back from the edge of the lid
    back = (t) => line([[-118, 3], [-112, 0], [-88, 0], [-84, 6], [-76, 9], [-62, 18], [-58, 32], [30, 32], [52, 34], [56, 22], [74, 22], [80, 34], [118, 42]], t);
  const iron = (x, y, z, n) => ({ f: [1348 + 3 * n[0], 209 - 3 * n[1]], view: 'side', shine: 0.12 });
  const xyz = (s, t, q) => O.map((o, i) => o + A[i] * s + D[i] * t + Q[i] * q);
  add({ name: 'block', ghost: true, box: [-40, 460, 92, 520, 990, 1590], skin: 'torso', prims: [form((x, y, z) => { const [s, t, q] = stq(x, y, z), o = back(t) * 0.7; return max(abs(q) - 126 + o, s - 540 + o, 0.39 * q - s, abs(t) - 118); })] });
  { // laid out face by face: too crisp to be carved
    const m = new Raw(false), art = [], bone = [[rig.BONES.torso, 1]], L = 540, chips = [[1, 470, 20, 12], [1, 60, 26, 9], [-1, 455, 16, 11], [-1, 250, 14, 7], [1, 300, 12, 6], [-1, 90, 18, 8]],
      // where it broke off, askew and rough
      torn = (t, q) => 0.39 * q + 0.18 * t + 8 * sin(t * 0.055 + 1) * sin(q * 0.05) + 5 * sin(t * 0.16 + q * 0.11),
      levels = [[-118, 4], [-112, 0], [-89, 0], [-84, 7], [-76, 9], [-62, 18], [-57, 32], [-40, 32], [-20, 32], [0, 32], [20, 32], [38, 33], [51, 34], [56, 22], [74, 22], [80, 34], [118, 42]],
      lid = (o, s, g) => { let c = 0; for (const [e, a, w, d] of chips) if (e === g) c += d * bump(s - a, w); return c * step(8, 0, o); };
    const put = (view, u, v, uv, N, P) => { // a sheet of nu by nv places
      const g = [], n = [N[0], N[1], N[2]];
      for (const i of u) for (const j of v) { const p = P(i, j); g.push(m.v([p[0] * K, (rig.floor - p[1]) * K, (p[2] - rig.side) * K], [n[0], -n[1], n[2]], 0x808080, bone)); art.push([view, uv(i, j)]); }
      for (let i = 0; i < u.length - 1; i++) for (let j = 0; j < v.length - 1; j++) { const a = i * v.length + j, c = a + v.length; m.t(g[a], g[a + 1], g[c + 1]); m.t(g[a], g[c + 1], g[c]); }
    }, span = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n), neg = (v) => v.map((e) => -e), lean = (N, dt, d) => N.map((e, i) => e * dt - D[i] * d);
    for (let k = 0; k < levels.length - 1; k++) {
      const [t0, o0] = levels[k], [t1, o1] = levels[k + 1], carved = t0 >= -57 && t1 <= 51, tt = [t0, t1], o = (t) => (t === t0 ? o0 : o1), rise = (view, a, t) => (carved && t > -57 && t < 51 ? (lum(view, a, t) - 0.45) * 13 : 0);
      for (const g of [-1, 1]) {
        const view = g > 0 ? 'outer' : 'inner';
        put(view, tt, span(0, 1, carved ? 26 : 16), (t, f) => { const s0 = torn(t, g * (126 - o(t))); return [mix(max(s0, g > 0 ? 6 : -46), g > 0 && t > 52 ? 455 : L - 14 - 1.5 * o(t), f), t < -84 ? -84 - (-84 - t) * (g > 0 ? 0.4 : 0.65) : min(t, g > 0 ? 104 : 112)]; }, lean(g > 0 ? Q : neg(Q), t1 - t0, o0 - o1).map((e) => e / (t1 - t0)),
          (t, f) => { const q0 = g * (126 - o(t)), s = mix(torn(t, q0), L - 1.5 * o(t), f); return xyz(s, t, q0 + g * (rise(view, s, t) * step(0, 0.04, f) * step(1, 0.96, f) - lid(o(t), s, g))); });
      }
      put('end', tt, span(-1, 1, 12), (t, f) => [f * (119 - o(t)) - 3, (t < -84 ? -84 - (-84 - t) * 0.6 : min(t, 108)) + 0.07 * f * 119 + 4], lean(A, t1 - t0, 1.5 * (o0 - o1)).map((e) => e / (t1 - t0)),
        (t, f) => { const q = f * (126 - o(t)); return xyz(L - 1.5 * o(t) + rise('end', q, t) * step(1, 0.92, abs(f)), t, q - Math.sign(f) * (abs(f) === 1 ? lid(o(t), L, Math.sign(f)) : 0)); });
      put('torn', tt, span(-1, 1, 7), (t, f) => [clamp(f * (126 - o(t)), -94, 90), clamp(t, -94, 90)], neg(A), (t, f) => { const q = f * (126 - o(t)); return xyz(torn(t, q), t, q); });
    }
    put('torn', span(0, 1, 16), span(-1, 1, 6), (f, g) => { const w = (v) => abs((((v % 4) + 4) % 4) - 2) - 1; return [w(f * 6.2 + 0.4) * 82, g * 80]; }, neg(D), (f, g) => { const s = mix(torn(-118, g * 122), L - 6, f); return xyz(s, -118 + 1.5 * sin(s * 0.05 + g * 3), g * 122 - (abs(g) === 1 ? g * lid(0, s, g) : 0)); });
    put('stone', span(0, 1, 4), span(-1, 1, 2), (f, g) => [f * 200 - 100, g * 84], D, (f, g) => xyz(mix(torn(118, g * 84), L - 63, f), 118, g * 84));
    main.push(raw(m.mesh, { name: 'block', art: (x, y, z, n, as, v) => same(...art[v]) }));
    // ropes and a chain over the top of it, from where they are painted on one side to where they are on the other
    for (const [a, b] of [[83, 118], [121, 158], [368, 412], [402, 440]]) {
      const pts = [[-1, -92], [-1, -112], [-0.96, -124], [-0.4, -125], [0.3, -124], [0.96, -124], [1, -112], [1, -92]].map(([g, t]) => xyz(mix(a, b, (g + 1) / 2), t, g * 129)), o = xyz(a, -118, 0);
      main.push(bar({ pts, r: 8.5, n: 6, bone: 'torso', art: (x, y, z, n) => { const q = stq(x, y, z), u = clamp(abs(((q[2] + 130) / 130) % 2 - 1)), up = n[0] * D[0] - n[1] * D[1] + n[2] * D[2]; return same('side', [1451 - 16 * u + 5 * dot([n[0], -n[1], n[2]], A), 220 + 38 * u + 2 * up]); } }));
    }
    main.push(chain({ name: 'over', pts: [[250, -100, -130], [256, -122, -122], [300, -125, -40], [340, -125, 50], [378, -124, 122], [382, -100, 131]].map((p) => xyz(...p)), l: 30, w: 0.62, bone: () => ({ torso: 1 }), art: iron }));
  }

  /* ---------- trunk ---------- */
  const plain = (x, y, z, n, as) => ({ ...as, s: as.f, sv: 'front' });
  const trunk = loft([[412, 0, 60, 1190, 1310], [428, 0, 104, 1158, 1334], [446, 0, 134, 1138, 1350], [480, 0, 188, 1120, 1382], [540, 0, 200, 1110, 1392], [600, 0, 190, 1114, 1386], [660, 0, 172, 1126, 1374], [720, 0, 158, 1142, 1376], [790, 0, 160, 1146, 1392], [870, 0, 172, 1140, 1398]], { fat: 2.25 }),
    round = (x, y, z, n, as) => (y < 462 ? stone(x, y, z, n) : { ...as, ...((z < 1310 || y > 740) && { s: [B - Math.sign(x) * (110 + 0.35 * abs(z - 1250)), y], sv: 'back' }) }), low = (x, y) => two('hips', 'torso', step(860, 770, y));
  add({ name: 'trunk', box: [-210, 210, 408, 880, 1095, 1400], cell: 6.4, tris: 1200, skin: low, art: round, prims: [
    form((x, y, z) => max(trunk(abs(x), y, z), 414 - y, y - 872)),
    ...SIDES.flatMap((s) => [form(rock(88, 560, 1340, 84, 54, 54, 3), { side: s, k: 0.014 }), form(rock(104, 575, 1172, 92, 78, 64, 9), { side: s, k: 0.014 }), form(rock(96, 680, 1180, 72, 54, 48, 11), { side: s, k: 0.014 }), form(rock(130, 660, 1290, 42, 62, 60, 17), { side: s, k: 0.012 })]),
  ] });
  const bib = loft([[530, 0, 176, 1120, 1426], [620, 0, 190, 1116, 1441], [720, 0, 172, 1140, 1438], [790, 0, 174, 1142, 1438], [870, 0, 186, 1136, 1430]], { fat: 2.3 });
  add({ name: 'bib', box: [-200, 200, 532, 875, 1230, 1452], cell: 5, tris: 620, skin: low, art: plain, prims: [
    form((x, y, z) => max(abs(bib(abs(x), y, z) + 4) - 5.5, abs(x + 4) - line([[540, 96], [600, 114], [650, 130], [690, 152], [716, 176], [870, 200]], y), 541 + 3 * sin(x * 0.05) - y, y - 868, 1262 - z)),
    // his pocket
    form((x, y, z) => max(abs(bib(abs(x), y, z) - 3) - 5, abs(x + 1) - 83, 617 - y, y - 706 - 14 * (1 - abs(x) / 84), 1300 - z)),
  ] });
  // straps over his shoulders
  for (const s of SIDES) add({ name: 'strap', side: s, box: [78, 126, 470, 588, 1340, 1448], cell: 4, tris: 160, skin: 'torso', art: (x, y, z, n, as) => ({ ...as, s: as.f, sv: 'front' }), prims: [form((q, y, z) => max(abs(max(trunk(q, y, z), 0) - line([[470, 12], [540, 20], [585, 40]], y)) - 6, abs(q - line([[478, 92], [580, 107]], y)) - 15, 478 - y, y - 580, 1330 - z), { side: s })] });
  const belt = loft([[770, 0, 176, 1138, 1442], [860, 0, 184, 1132, 1440]], { fat: 2.3 });
  add({ name: 'belt', box: [-205, 205, 768, 862, 1115, 1465], cell: 5, tris: 900, skin: 'hips', art: (x, y, z, n, as) => ({ ...as, s: [B - 150 + 0.45 * (z - 1140), y], sv: 'back' }), prims: [
    form((x, y, z) => max(abs(belt(abs(x), y, z) - 2) - 6, abs(y - 816) - 32)),
  ] });

  /* ---------- his mantle and hood, all one carved shell ---------- */
  const shawl = loft([[222, 0, 10, 1296, 1330], [232, 0, 38, 1272, 1372], [250, 0, 58, 1255, 1396], [280, 0, 74, 1238, 1416], [310, 0, 82, 1228, 1414], [345, 0, 90, 1214, 1402], [380, 0, 100, 1196, 1388], [405, 0, 118, 1174, 1384], [425, 0, 152, 1142, 1384], [445, 0, 170, 1116, 1390], [480, 0, 174, 1104, 1402], [530, 0, 164, 1100, 1412]], { soft: 6 });
  add({ name: 'mantle', box: [-186, 186, 218, 532, 1090, 1430], cell: 5, tris: 2000, skin: (x, y) => two('torso', 'head', step(430, 372, y)),
    art: (x, y, z, n, as) => (z > 1330 && abs(n[0]) < 0.8 ? { ...as, s: as.f, sv: 'front' } : z < 1205 ? { ...as, s: [B - Math.sign(x) * (60 + 0.5 * abs(z - 1240)), y], sv: 'back' } : as), prims: [
      form((x, y, z) => {
        const q = abs(x), a = abs(atan2(q, z - 1262)), hem = line([[0, 523], [0.5, 508], [0.9, 478], [1.25, 430], [1.6, 407], [2, 414], [2.4, 456], [2.8, 493], [PI, 498]], a) + 4 * sin(x * 0.12 + z * 0.09),
          face = max(1296 - z, q - line([[284, 8], [292, 44], [320, 65], [365, 71], [410, 72], [440, 58], [468, 26], [484, 0]], y), 284 - y, y - 484), swag = 5 * sin((y + 0.0016 * q * q) * 0.12) * step(1.9, 2.5, a) * step(380, 420, y);
        return max(abs(shawl(q, y, z) - swag + 6) - 7, y - hem, -face, 220 - y);
      }),
    ] });
  const lining = loft([[262, 0, 42, 1266, 1310], [300, 0, 60, 1248, 1312], [345, 0, 70, 1236, 1316], [430, 0, 74, 1212, 1326], [488, 0, 72, 1215, 1336]]);
  add({ name: 'dark', box: [-95, 95, 258, 494, 1190, 1350], cell: 8, tris: 220, skin: (x, y) => two('torso', 'head', step(440, 400, y)), art: () => same('front', [471, 413]), prims: [form((x, y, z) => max(lining(x, y, z), 262 - y, y - 488))] });
  const face = loft([[286, 0, 48, 1290, 1378], [320, 0, 52, 1290, 1396], [350, 0, 53, 1290, 1400], [380, 0, 52, 1290, 1402], [410, 0, 43, 1294, 1402], [430, 0, 28, 1304, 1398], [440, 0, 14, 1320, 1384]], { keel: 5, kw: 26, soft: 6 });
  add({ name: 'face', box: [-60, 60, 282, 446, 1286, 1432], cell: 3.4, tris: 900, skin: 'head', art: (x, y, z, n, as) => (abs(n[0]) < 0.75 ? { ...as, s: as.f, sv: 'front' } : as), prims: [
    form((x, y, z) => max(face(abs(x), y, z) - (lum('front', C + x, y) - 0.45) * 7, 284 - y)),
    form((x, y, z) => { const t = clamp((y - 338) / 42); return (hypot(x / (7 + 7 * t), (y - 360) / 26, (z - 1400) / (12 + 9 * t)) - 1) * 10; }, { k: 0.008 }),
  ] });
  for (const s of SIDES) {
    main.push(lathe({ o: [s * 32, 338, 1392], dir: [s * 0.08, 0, 1], n: 12, bone: 'head', profile: [[0, 24], [24, 24], [28, 22], [28, 17], [25, 16], [27, 8], [28, 0]], art: (x, y, z, n, as) => same('front', as.f, { shine: hypot(x - s * 34, y - 338) < 15 ? 0.5 : 0.2 }) }));
    main.push(bar({ pts: [[s * 54, 337, 1402], [s * 70, 337, 1380]], r: 6, n: 5, bone: 'head', art: (x, y, z, n, as) => same('front', as.f) }));
  }
  main.push(lathe({ o: [2, 316, 1396], dir: [0, -0.1, 1], n: 8, bone: 'head', profile: [[0, 11], [20, 11], [24, 7], [24, 0]], art: (x, y, z, n, as) => same('front', as.f, { shine: 0.2 }) }));

  /* ---------- arms ---------- */
  const armD = loft([[418, 196, 8, 1200, 1250], [426, 198, 28, 1172, 1276], [442, 201, 46, 1146, 1302], [465, 206, 58, 1134, 1322], [500, 211, 70, 1130, 1322], [540, 226, 72, 1130, 1306], [575, 241, 64, 1130, 1299], [610, 252, 66, 1130, 1296], [650, 282, 76, 1130, 1290], [690, 306, 80, 1133, 1290], [730, 327, 74, 1143, 1295], [780, 351, 64, 1170, 1308], [820, 371, 56, 1200, 1326], [850, 385, 50, 1222, 1336], [874, 393, 44, 1232, 1340]], { fat: 2.15, soft: 6 }),
    [, EL, WR] = rig.arm;
  for (const s of SIDES) {
    const n = LR(s), skin = (x, y) => {
        const q = abs(x), t = y + 0.35 * (q - EL[0]);
        if (y < 580 && t < 596) return two('sh' + n, 'ua' + n, step(455, 570, y));
        if (t < EL[1] + 82) return two('ua' + n, 'la' + n, step(EL[1] - 34, EL[1] + 40, t));
        return two('la' + n, 'ha' + n, step(WR[1] + 4, WR[1] + 30, y));
      }, art = (x, y, z, nn, as) => (nn[1] > 0.72 && y < 520 ? stone(x, y, z, nn) : s < 0 ? as : { ...as, sv: 'sideL' }), Rk = (o, r, k = 0.012) => form(trim(rock(...o, r), { s }), { side: s, k });
    add({ name: 'arm', side: s, box: [120, 450, 412, 884, 1115, 1355], cell: 5.4, tris: 1400, skin, art, prims: [
      form(trim((q, y, z) => max(armD(q, y, z), 416 - y, y - 876), { s, round: 14 }), { side: s }),
      Rk([218, 500, 1226, 84, 70, 100], 2), Rk([246, 608, 1210, 62, 62, 84], 4), Rk([298, 688, 1200, 78, 58, 78], 8), Rk([330, 740, 1220, 70, 70, 70], 10), Rk([372, 822, 1262, 58, 60, 60], 14, 0.008),
    ] });
    main.push(hand({ s, back: [[868, 1240, 1325], [900, 1236, 1352], [940, 1246, 1376], [980, 1252, 1378], [1010, 1262, 1376]], mid: [1306, 940], palm: ['stone', 0, 0], k: 1.6 }));
  }
  // the cherub on his right shoulder, and the column he wears for a sleeve
  add({ name: 'cherub', side: -1, box: [215, 312, 415, 566, 1170, 1305], cell: 4, tris: 420, skin: 'shR', prims: [
    form((q, y, z) => min(...[[238, 440, 1236, 20, 21, 19], [264, 482, 1234, 28, 34, 25], [286, 510, 1224, 20, 22, 18], [286, 510, 1247, 20, 22, 18], [291, 536, 1238, 15, 28, 13], [250, 462, 1272, 9, 20, 34], [250, 462, 1200, 9, 20, 34], [262, 480, 1190, 9, 10, 26], [262, 480, 1284, 9, 10, 24]].map(([a, b, c, i, j, k]) => (hypot((q - a) / i, (y - b) / j, (z - c) / k) - 1) * min(i, j, k)), 40), { side: -1 }),
  ] });
  add({ name: 'column', side: -1, box: [270, 480, 600, 905, 1115, 1370], cell: 4.6, tris: 1300, skin: 'laR', prims: [
    along('laR', (x, y, z) => {
      const r = hypot(x, z), a = atan2(x, z), drum = max(r - mix(70, 66, clamp((y - 30) / 110)) + 5 * max(0, 1 - 1.6 * abs(sin(a * 9))) * step(38, 46, y) * step(146, 138, y), 26 - y, y - 156),
        base = min(max(hypot(max(0, r - 66), y - 156) - 10, 0 - 60 + r - 20), hypot(max(0, r - 68), y - 174) - 11), cap = max(r - 77 + 3 * abs(sin(a * 12)) * step(24, 16, abs(y - 18)), abs(y - 18) - 13), lid = max(max(abs(x), abs(z)) - 72, r - 88, abs(y + 1) - 7);
      return max(min(drum, base, cap, lid), 46 - r);
    }, { trim: true }),
    // its scrolls, before and behind, and what is left of the drum above
    ...[-1, 1].map((e) => along('laR', (x, y, z) => max(hypot(z - e * 62, y - 14) - 21 + 3 * cos(hypot(z - e * 62, y - 14) * 0.9), abs(abs(x) - 62) - 22), { k: 0.004, trim: true })),
    along('laR', (x, y, z) => max(abs(hypot(x, z) - 66) - 9, abs(atan2(z, x)) - 0.55, y, -y - line([[-40, 22], [-8, 56], [18, 40], [40, 26]], z)), { k: 0.004, trim: true }),
  ] });

  /* ---------- the brass in his right shoulder ---------- */
  const brass = (x, y, z, n, as) => ({ ...as, shine: 0.3 });
  main.push(lathe({ o: [-133, 458, 1172], dir: [-14, -124, -80], n: 14, bone: 'torso', art: brass, profile: [[0, 46], [12, 46], [14, 36], [62, 37], [62, 44], [74, 44], [76, 30], [88, 28], [88, 14], [110, 13], [110, 19], [120, 17], [122, 7], [142, 6], [142, 12], [150, 9], [152, 0]] }));
  const wheel = (o, dir, r, t = 6) => { const h = hoop(o, dir, r); main.push(bar({ pts: h, r: t, n: 5, close: true, bone: 'torso', art: brass })); for (const i of [0, 7]) main.push(bar({ pts: [h[i], h[(i + 7) % 14]], r: 3.6, n: 4, bone: 'torso', art: brass }), bar({ pts: [h[(i + 3) % 14], h[(i + 10) % 14]], r: 3.6, n: 4, bone: 'torso', art: brass })); };
  wheel([-150, 332, 1092], [-14, -124, -80], 38);
  main.push(lathe({ o: [-82, 486, 1142], dir: [-1, -14, -114], n: 14, bone: 'torso', art: brass, profile: [[0, 54], [16, 54], [18, 40], [42, 37], [42, 29], [64, 27], [66, 15], [82, 12], [84, 8], [112, 7], [116, 0]] }));
  wheel([-83, 473, 1028], [-1, -14, -114], 40);
  main.push(bar({ pts: curve([[-108, 372, 1150], [-84, 350, 1158], [-58, 354, 1172], [-42, 372, 1184], [-38, 402, 1190]], 3), r: 12, n: 7, bone: 'torso', art: brass }));

  /* ---------- what hangs from his belt ---------- */
  const box = (o, h, r) => (x, y, z) => { const d = [abs(x - o[0]) - h[0] + r, abs(y - o[1]) - h[1] + r, abs(z - o[2]) - h[2] + r]; return hypot(...d.map((v) => max(0, v))) + min(0, max(...d)) - r; };
  for (const s of SIDES) add({ name: 'pouch', side: s, box: [150, 245, 800, 945, 1115, 1240], cell: 5, tris: 220, skin: () => two('hips', 'sk' + LR(s), 0.35), art: (x, y, z, n, as) => ({ ...as, s: [min(z, 1190), max(y, 828)] }), prims: [form(box([196, 874, 1178], [28, 60, 46], 12), { side: s }), form(box([200, 842, 1178], [30, 30, 49], 10), { side: s })] });
  const hung = (p, r, n = 7, art = plain) => main.push(bar({ pts: p, r, n, bone: 'hips', art }));
  hung(curve([[75, 986, 1448], [75, 860, 1452], [75, 786, 1452], [84, 758, 1450], [106, 750, 1444], [164, 750, 1412], [184, 762, 1396], [192, 790, 1384], [194, 868, 1364], [180, 892, 1364], [164, 902, 1368]], 2), 13, 7, (x, y, z, n, as) => ({ ...plain(x, y, z, n, as), shine: 0.25 }));
  add({ name: 'hammer', box: [-135, -5, 742, 806, 1395, 1470], cell: 4, tris: 140, skin: 'hips', prims: [form(box([-48, 778, 1436], [39, 19, 21], 5)), form(box([-72, 772, 1436], [14, 24, 23], 4))] });
  hung([[-80, 800, 1446], [-88, 890, 1446], [-94, 977, 1442]], [11, 12, 13.5]);
  for (const [x, a, b, z] of [[-162, 752, 906, 1398], [-139, 756, 912, 1414]]) hung([[x + 2, a, z], [x + 1, a + 12, z], [x, b - 34, z], [x - 3, b, z]], [10, 6.5, 6, 8], 5);

  /* ---------- legs ---------- */
  const hem = loft([[840, 0, 176, 1130, 1400], [950, 0, 194, 1124, 1402], [1070, 0, 216, 1118, 1404]]),
    thigh = loft([[850, 104, 84, 1150, 1374], [960, 118, 82, 1175, 1374], [1030, 132, 68, 1192, 1373], [1080, 132, 64, 1204, 1368], [1110, 130, 60, 1212, 1362], [1150, 128, 58, 1212, 1350]], { fat: 2.2 }),
    shin = loft([[1130, 126, 54, 1192, 1340], [1160, 130, 66, 1172, 1334], [1200, 137, 76, 1160, 1328], [1250, 138, 70, 1168, 1314], [1300, 143, 56, 1174, 1302], [1335, 146, 60, 1166, 1300], [1352, 147, 62, 1166, 1296], [1378, 148, 56, 1176, 1300]], { fat: 2.4, soft: 5 }),
    legArt = (x, y, z, n, as) => {
      if (y < 1046) return stone(x, y, z, n);
      // before his knee hangs the apron, in every picture
      return n[2] > 0.3 && y < 1200 && abs(x) < 140 ? { ...as, f: [C - abs(x), y], view: 'legs' } : as;
    };
  for (const s of SIDES) {
    const n = LR(s), KN = rig.leg[1];
    add({ name: 'thigh', side: s, box: [20, 215, 846, 1156, 1140, 1385], cell: 7, tris: 420, art: legArt, skin: (x, y) => (y < 1010 ? two('hips', 'th' + n, step(870, 975, y)) : two('th' + n, 'sn' + n, step(KN[1] - 40, KN[1] + 36, y))), prims: [
      form((q, y, z) => max(smin(smin(max(thigh(q, y, z), 850 - y, y - 1150), rock(118, 985, 1310, 76, 76, 62, 21)(q, y, z), 14), rock(134, 1062, 1300, 62, 52, 70, 23)(q, y, z), 14), hem(q, y, z) + 17), { side: s })] });
    add({ name: 'knee', side: s, box: [65, 200, 1086, 1204, 1255, 1380], cell: 4.6, tris: 240, art: legArt, skin: () => two('th' + n, 'sn' + n, 0.5), prims: [form(rock(126, 1144, 1312, 54, 54, 58, 31, { n: 11, flat: 0.84 }), { side: s })] });
    add({ name: 'shin', side: s, box: [55, 222, 1126, 1386, 1150, 1345], cell: 5, tris: 760, art: legArt, skin: 'sn' + n, prims: [
      form(trim((q, y, z) => max(shin(q, y, z), 1132 + 0.35 * abs(q - 131) - y, y - 1382 + 6 * bump(q - 147, 30)), { s, round: 8 }), { side: s }), form(rock(136, 1212, 1236, 74, 72, 74, 35), { side: s, k: 0.01 }), form(rock(147, 1356, 1236, 62, 26, 66, 37), { side: s, k: 0.004 })] });
    main.push(foot({ s, e: 1.13, turn: 0.18, extra: [form(rock(150, 1398, 1278, 54, 30, 50, 41), { side: s, k: 0.006 })] }));
  }

  /* ---------- cloth, torn by the picture ---------- */
  main.push(cloth({ name: 'apron', nu: 8, nv: 8, P: (u, v) => [-138 + 286 * v, 842 + 352 * u, 1428 - 6 * u - 46 * (2 * v - 1) ** 2 + 6 * u * sin(v * 12 + 2 * u)], bone: (u) => two('hips', 'front', step(0, 0.16, u)), art: (x, y, z, n, as) => ({ f: as.f, view: 'loin', b: as.f, bv: 'loin' }) }));
  const out = (a, y) => { let r = 100; for (let i = 0; i < 24; i++) r -= hem(abs(sin(a) * r), y, 1258 + cos(a) * r) * 0.9; return r; };
  main.push(cloth({ name: 'skirt', nu: 7, nv: 38, P: (u, v) => {
      const y = 846 + 224 * u, e = mix(0.52, 0.62, max(0, u)), a = e + (2 * PI - 2 * e) * v, r = out(a, y) + 7 * max(0, u) * sin(a * 13 + 1.4 * sin(u * 4)) * step(0, 0.3, u);
      return [sin(a) * r, y, 1258 + cos(a) * r];
    },
    bone: (u, v) => { const a = 0.6 + (2 * PI - 1.2) * v, h = step(0, 0.4, u), b = step(0.2, -0.75, cos(a)) * (1 - 0.35 * abs(sin(a))), l = clamp(0.5 + 1.4 * sin(a)); return { hips: 1 - h, back: h * b, skL: h * (1 - b) * l, skR: h * (1 - b) * (1 - l) }; },
    out: 1, art: (x, y, z, n, as) => ({ f: as.f, view: 'skirtF', s: as.s, sv: 'skirtS', b: as.b, bv: 'skirtB' }) }));

  /* ---------- the chain that hangs from the block ---------- */
  main.push(chain({ name: 'chain', pts: [[237, 470, 1412], [237, 600, 1416], [237, 738, 1418]], l: 33, w: 0.6, around: 8, bone: (t) => (t < 0.45 ? { cape: 1 } : { train: 1 }), art: iron }));

  /* ---------- his lance, upright, held where he will grip it: its picture stands at x 2561, and he grips it at y 1160 ---------- */
  const [GX, GY, GZ] = rig.gear, up = GY - 1160, art = (x, y, z, n) => { const Y = y - up; return { f: [2561 + (x - GX), Y], view: 'lance', s: [2561 + (z - GZ), Y], sv: 'lance', b: [2561 - (x - GX), Y], bv: 'lance', shine: Y < 655 || Y > 1328 || (Y > 988 && Y < 1010) ? 0.3 : 0 }; };
  add({ name: 'lance', ghost: true, box: [GX - 45, GX + 45, up + 270, up + 1455, GZ - 45, GZ + 45], skin: 'gear', prims: [form(pipe([[GX, up + 290, GZ], [GX, up + 640, GZ], [GX, up + 660, GZ], [GX, up + 1440, GZ]], [30, 32, 23, 24]))] });
  const turned = (rows, n) => lathe({ o: [GX, up, GZ], dir: [0, 1, 0], n, bone: 'gear', profile: rows, art });
  main.push(turned([[330, 8], [277, 14], [275, 23], [280, 26], [298, 25], [302, 19], [325, 20], [380, 33], [385, 36], [398, 36], [400, 26], [418, 26], [422, 33], [468, 33], [472, 26], [486, 25], [488, 33], [502, 33], [504, 24], [526, 24], [528, 31], [605, 31], [608, 24], [638, 24], [642, 28], [656, 28], [658, 22], [986, 22], [989, 28], [1007, 28], [1010, 22], [1168, 23], [1326, 22], [1329, 28], [1345, 28], [1350, 31], [1358, 30], [1364, 21], [1384, 29], [1393, 43], [1404, 43], [1412, 28], [1426, 14], [1431, 8], [1438, 13], [1447, 11], [1452, 0]], 12));
  const g = (px, py, z = 0) => [GX + px - 2561, py + up, GZ + z], held = (pts, r, n = 6, close) => main.push(bar({ pts, r, n, close, bone: 'gear', art }));
  held([g(2532, 560), g(2478, 560)], 11, 8);
  held(hoop(g(2481, 560), [1, 0, 0], 34, 12), 6, 5, true);
  held([g(2481, 526), g(2481, 594)], 4, 4); held([g(2481, 560, -34), g(2481, 560, 34)], 4, 4);
  held([g(2528, 447), g(2512, 447), g(2510, 447), g(2500, 447)], [8, 8, 17, 17], 8);
  held([g(2590, 447), g(2626, 447)], 10, 7);
  held([g(2590, 560), g(2642, 560)], 15, 8);
  held([g(2627, 382), g(2627, 392), g(2627, 412), g(2627, 432), g(2627, 447), g(2627, 460), g(2627, 520), g(2627, 560)], [5, 10, 8, 6, 13, 8, 7, 9], 7);
  held([g(2632, 562), g(2658, 616)], 7, 6);
  return { main };
}
await sculptLocal(import.meta.url, 'mason', make, { shadow: 1200 });
