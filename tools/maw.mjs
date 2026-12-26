// The Orchard Maw of the Painted Orchards, after its turnaround: a great egg of cracked marble that has split from side to side into a mouth, with gums
// and golden teeth, petals inside it round a glowing pear, briars up its flanks and nine roots to walk on. js/creature.js stands it up, js/local_maw.js
// moves it. Run tools/skin_maw.py first. Writes js/mesh/foe_maw.js.
import { sculptLocal, curve, line, step, mix, clamp, pipe, ball, smin, smax, max, min, abs, hypot, sin, cos, atan2, PI, SIDES, Raw } from './locals.mjs';

const C = 1387, MID = 760, { acos, sqrt, floor } = Math;
/* ---------- the egg: how far it reaches at each height, to its sides, behind and before ---------- */
const FRONT = 1.65, ROWS = [[402, 2, 2, 28], [406, 40, 26, 80], [415, 82, 60, 132], [435, 128, 105, 196], [460, 168, 150, 224], [490, 206, 190, 262], [530, 251, 227, 300], [600, 276, 269, 316], [670, 290, 295, 320], [740, 300, 306, 326], [810, 300, 304, 328], [880, 298, 298, 328], [940, 285, 266, 324], [980, 266, 246, 302], [1020, 235, 215, 262], [1060, 193, 170, 213], [1090, 150, 130, 143], [1108, 88, 80, 90], [1118, 2, 2, 2]],
  row = (i) => { const L = ROWS.map((r) => [r[0], r[i]]); return (y) => line(L, y); }, W = row(1), ZB = row(2), ZF = row(3);
// a table of distances to a line of places, below 0 inside it
const table = (P, x0, x1, y0, y1, shut = true, s = 3) => {
  const w = floor((x1 - x0) / s) + 1, h = floor((y1 - y0) / s) + 1, D = new Float32Array(w * h), n = P.length, m = shut ? n : n - 1;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = x0 + i * s, y = y0 + j * s; let d = 1e9, on = false;
    for (let k = 0; k < m; k++) {
      const [ax, ay] = P[k], [bx, by] = P[(k + 1) % n], ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1));
      d = min(d, hypot(x - ax - ex * t, y - ay - ey * t));
      if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * ex) on = !on;
    }
    D[j * w + i] = on ? -d : d;
  }
  return (x, y) => { const u = clamp(x - x0, 0, x1 - x0 - s) / s, v = clamp(y - y0, 0, y1 - y0 - s) / s, i = min(w - 2, floor(u)), j = min(h - 2, floor(v)), a = u - i, b = v - j, q = j * w + i; return (D[q] * (1 - a) + D[q + 1] * a) * (1 - b) + (D[q + w] * (1 - a) + D[q + w + 1] * a) * b; };
};
const shape = table([...ROWS.map((r) => [r[1], r[0]]), ...ROWS.map((r) => [-r[1], r[0]]).reverse()], -30, 420, 330, 1190),
  egg = (x, y, z) => { const w = W(y), k = z > C ? ZF(y) : ZB(y); const v = abs(z - C) * clamp(w / max(k, 1), 0.6, 1.3); return shape(z > C ? (abs(x) ** FRONT + v ** FRONT) ** (1 / FRONT) : hypot(x, v), y); },
  // on it, or so far below: what z is before him at x and y
  before = (x, y, d = 0) => { let a = C, b = C + 400; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (egg(x, y, m) < d) a = m; else b = m; } return a; },
  beside = (y, z, d = 0) => { let a = 0, b = 420; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (egg(m, y, z) < d) a = m; else b = m; } return a; };
/* ---------- where it is broken open, as it is painted from before and from beside ---------- */
const FU = [[205, 775], [210, 740], [235, 690], [275, 660], [280, 645], [270, 600], [262, 555], [320, 545], [330, 560], [360, 515], [395, 500], [440, 498], [470, 455], [484, 430], [500, 450], [530, 480], [540, 495], [600, 485], [650, 510], [655, 545], [700, 548], [720, 600], [735, 660], [750, 700], [765, 760], [790, 765]],
  FL = [[790, 770], [770, 810], [745, 830], [745, 880], [725, 895], [725, 915], [690, 920], [680, 960], [610, 965], [585, 970], [580, 1000], [520, 1040], [514, 1065], [500, 1030], [470, 985], [400, 1000], [370, 960], [345, 935], [290, 945], [285, 935], [260, 860], [250, 830], [215, 840], [205, 800]],
  SU = [[1640, 470], [1632, 490], [1590, 500], [1545, 555], [1490, 545], [1420, 540], [1450, 560], [1470, 590], [1500, 620], [1490, 640], [1440, 680], [1430, 710], [1350, 725], [1335, 765], [1300, 795], [1255, 810]],
  SL = [[1265, 813], [1350, 800], [1380, 820], [1430, 835], [1480, 835], [1490, 875], [1515, 885], [1505, 945], [1530, 955], [1590, 925], [1620, 945], [1640, 960], [1690, 925]],
  fromFront = table([[150, 770], ...FU, [840, 766], ...FL, [150, 800]], 170, 820, 380, 1130), fromSide = table([...SU, ...SL, [1800, 925], [1800, 470]], 1040, 1760, 380, 1130),
  gap = (x, y, z) => { const k = max(step(150, 240, abs(x)), 1 - step(1400, 1470, z)); return (k < 1 ? fromFront(494 + x, y) * (1 - k) : 0) + (k ? fromSide(z, y) * k : 0); },
  // and where the upper half of it parts from the lower all the way round
  parting = (z, x = 0) => line([[1070, 800], [1140, 812], [1200, 838], [1265, 809], [1300, 798], [1700, 790]], z) + (1 - step(1200, 1255, z)) * (13 * sin(x / 27) + 8 * sin(x / 11 + 1) + 5 * sin(x / 5.3));

function make({ rig, K, form, part, cloth, lathe, raw, one, at }) {
  // a bar like that of locals.mjs, but its rings follow one another without a turn, however it bends: these go straight up as often as not
  const unit = (v) => { const l = hypot(...v) || 1; return v.map((q) => q / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    bar = ({ pts, r, n = 6, bone, ...more }) => {
      const m = new Raw(false), P = pts.map((p) => at(...p)), D = P.map((_, i) => unit([0, 1, 2].map((k) => P[min(P.length - 1, i + 1)][k] - P[max(0, i - 1)][k]))), skin = (t) => (typeof bone === 'function' ? Object.entries(bone(t)).map(([k, w]) => [rig.BONES[k], w]) : [[rig.BONES[bone], 1]]), ids = [];
      let s = unit(cross(D[0], abs(D[0][1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]));
      P.forEach((p, i) => {
        const d = D[i], along = s[0] * d[0] + s[1] * d[1] + s[2] * d[2]; s = unit(s.map((v, k) => v - d[k] * along));
        const f = cross(d, s), R = (Array.isArray(r) ? r[i] : r) * K;
        for (let j = 0; j <= n; j++) { const a = (j / n) * 2 * PI, q = [0, 1, 2].map((k) => s[k] * cos(a) + f[k] * sin(a)); ids.push(m.v(p.map((v, k) => v + q[k] * R), q, 0x808080, skin(i / (P.length - 1)))); }
      });
      for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; m.t(ids[a], ids[a + 1], ids[b + 1]); m.t(ids[a], ids[b + 1], ids[b]); }
      return raw(m.mesh, more);
    };
  // the shell's own two pictures (tools/skin_maw.py, unrolled): seen from straight above him and from below, 110 degrees to the edge of each
  const spread = (up) => (x, y, z) => { const dy = (y - MID) * (up ? -1 : 1), l = hypot(x, dy, z - C) || 1, r = (acos(clamp(dy / l, -1, 1)) / PI) * 180 * 4, a = atan2(x, z - C); return [r * sin(a), r * cos(a)]; },
    crown = (x, y, z) => one('crown', spread(true)(x, y, z)), bowl = (x, y, z) => one('bowl', spread(false)(x, y, z)),
    // marble without, and flesh within
    lined = (art) => (x, y, z, n) => { const N = [egg(x + 3, y, z) - egg(x - 3, y, z), egg(x, y - 3, z) - egg(x, y + 3, z), egg(x, y, z + 3) - egg(x, y, z - 3)]; return (N[0] * n[0] + N[1] * n[1] + N[2] * n[2]) / (hypot(...N) || 1) < -0.6 ? throat(x, y, z, 0.6) : art(x, y, z); },
    // dark, and streaked towards the back of it
    throat = (x, y, z, least = 0) => { const d = [x, y - MID, z - C], l = hypot(...d) || 1, a = max(least, acos(clamp(-d[2] / l, -1, 1)) / (PI * 0.66)), h = hypot(d[0], d[1]) || 1; return one('throat', [(d[0] / h) * a * 146, (d[1] / h) * a * 116]); };
  const main = [], glow = [], add = (o) => main.push(part(o)), half = (y, z) => (y < parting(z) ? 'jaw' : 'egg');

  /* ---------- the shell ---------- */
  const shell = (up) => form((x, y, z) => { const d = egg(x, y, z); if (abs(d) > 60) return abs(d) - 20; const s = y - parting(z, x); return smax(smax(up ? smax(d - 5, -d - 13, 3) : smax(d, -d - 18, 3), -gap(x, y, z), 4), up ? s + 2 : 2 - s, 3); });
  add({ name: 'jaw', box: [-310, 310, 395, 850, 1070, 1720], cell: 5.6, tris: 4500, art: lined(crown), skin: 'jaw', prims: [shell(true)] });
  add({ name: 'bowl', box: [-310, 310, 780, 1125, 1070, 1720], cell: 5.6, tris: 3900, art: lined(bowl), skin: 'egg', prims: [shell(false)] });
  // what of the lower half reaches up behind the upper, for when the mouth shuts and that slides away from it
  main.push(cloth({ name: 'nape', cut: false, nu: 10, nv: 18, out: 1, bone: () => ({ egg: 1 }), art: crown, P: (u, v) => {
    const y = MID - 284 * sin(mix(-0.36, 0.86, u)), r = 284 * cos(mix(-0.36, 0.86, u)), most = acos(clamp((C - line([[540, 1350], [650, 1345], [700, 1300], [730, 1255], [770, 1200], [800, 1165]], y)) / r, -1, 1)), a = mix(-most, most, v); return [r * sin(a), y, C - r * cos(a)];
  } }));
  // gold scrolls, raised a little, along those painted there: places in the crown's picture
  for (const P of [
    [[355, 550], [351, 520], [349, 500], [350, 482], [355, 466], [364, 456], [372, 455], [378, 461], [380, 470]], [[343, 497], [338, 482], [328, 470], [323, 450], [322, 435], [325, 422], [329, 414]], [[335, 483], [327, 480], [320, 482], [317, 490], [320, 497]],
    [[320, 570], [332, 567], [344, 556], [350, 542], [347, 527], [341, 520], [334, 523]], [[349, 526], [342, 516], [333, 513], [325, 519]], [[288, 564], [298, 568], [312, 567], [324, 560], [327, 552], [322, 543], [313, 543]], [[361, 548], [363, 535], [367, 525], [373, 522]],
    [[522, 545], [524, 525], [526, 505], [530, 485], [528, 465], [522, 452], [513, 446], [506, 451], [503, 466]], [[533, 497], [540, 482], [551, 470], [557, 452], [560, 435], [558, 418], [554, 406]], [[546, 480], [555, 479], [562, 484], [563, 491], [560, 497]],
    [[564, 570], [552, 568], [540, 557], [531, 542], [533, 528], [540, 521], [547, 524]], [[531, 526], [537, 516], [546, 512], [556, 519]], [[596, 564], [588, 566], [572, 567], [560, 561], [554, 552], [558, 543], [567, 543]], [[520, 548], [518, 535], [513, 526], [508, 521]], [[498, 492], [495, 504], [499, 519]],
  ]) {
    const pts = P.map(([u, v]) => { const t = (hypot(u - 440, v - 440) / 4 / 180) * PI, a = atan2(u - 440, v - 440), d = [sin(t) * sin(a), -cos(t), sin(t) * cos(a)]; let lo = 0, hi = 460; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (egg(d[0] * m, MID + d[1] * m, C + d[2] * m) < 5) lo = m; else hi = m; } return [d[0] * lo, MID + d[1] * lo, C + d[2] * lo]; });
    main.push(bar({ name: 'scroll', pts, r: pts.map((_, i) => { const t = i / (pts.length - 1); return P.length > 5 ? mix(5.6, 2.6, t) : mix(4.6, 2, t); }), n: 5, bone: 'jaw', art: (x, y, z) => one('crown', spread(true)(x, y, z), { shine: 0.3 }) }));
  }

  /* ---------- the gums, and what they hold ---------- */
  // [x, y of its root in the picture from before, x, y of its point, how thick, how far the point stands before the root]
  const upper = [[392, 535, 407, 645, 20, 46], [447, 527, 451, 577, 12, 12], [481, 520, 484, 563, 11, 10], [527, 520, 524, 565, 11.5, 10], [558, 527, 552, 574, 11.5, 12], [604, 537, 595, 636, 20, 46], [650, 580, 648, 623, 10, 14], [680, 597, 704, 657, 15, 20], [695, 652, 702, 693, 12, 14], [702, 692, 705, 720, 9, 8], [330, 590, 337, 625, 9, 12], [307, 625, 325, 670, 11.5, 20], [295, 665, 307, 690, 8, 10], [282, 692, 283, 712, 6, 5]],
    lower = [[295, 858, 302, 841, 7, 4], [310, 894, 316, 843, 12, 10], [334, 914, 336, 887, 8.5, 6], [356, 930, 356, 868, 13.5, 20], [405, 964, 404, 843, 23, 42], [456, 970, 462, 908, 13.5, 20], [491, 972, 491, 935, 10, 8], [527, 974, 527, 922, 12.5, 18], [584, 956, 577, 894, 14.5, 22], [632, 948, 628, 846, 21, 40], [659, 918, 660, 878, 9, 10], [687, 902, 706, 802, 18, 26]],
    root = ([x, y], d = -30) => [x - 494, y, before(x - 494, y, d)];
  const rim = (L, z) => [-24, -12, 0, 12, 24].reduce((s, d) => s + edge(L, z + d) / 5, 0), edge = (L, z) => { let i = 0; const Q = L[0][0] < L.at(-1)[0] ? L : L.slice().reverse(); while (i < Q.length - 2 && Q[i + 1][0] < z) i++; const [a, b] = [Q[i], Q[i + 1]]; return mix(a[1], b[1], clamp((z - a[0]) / (b[0] - a[0] || 1))); };
  const gum = (up, T) => {
    const S = T.map((t) => ({ p: up ? root(t, -40) : ((p) => [p[0], p[1] + 20, p[2]])(root(t, -31)), r: t[4] + (up ? 5 : 7), d: up ? -1 : 1 })), L = [...T].sort((a, b) => a[0] - b[0]).map((t) => root(t, -44)).map(([x, y, z]) => [x, y + (up ? 0 : 16), z]);
    return form((x, y, z) => {
      const d = egg(x, y, z);
      if (d > 30 || d < -95) return max(d - 10, -75 - d);
      const m = gap(x, y, z), wide = up ? 50 * step(1370, 1470, z) : 8 + 42 * step(1490, 1570, z), s = y - parting(z);
      let e = smax(smax(d + 16 + 5 * step(0, 30, -m), -d - 46, 8), max(-m - wide, m - 34), 12);
      e = smin(e, pipe(L, 13)(x, y, z), 14);
      for (const q of S) { const a = hypot(x - q.p[0], y - q.p[1], z - q.p[2]); if (a < 90) e = smin(e, a - q.r, 12); }
      return smax(max(e, up ? s + 30 : 24 - s), (1440 - z) * 0.7, 26);
    });
  };
  add({ name: 'gumU', box: [-300, 300, 420, 800, 1340, 1700], cell: 6, tris: 2500, skin: 'jaw', art: (x, y, z, n, as) => ({ ...as, b: as.f, bv: 'front', s: [z, min(y, rim(SU, z) + 62)] }), prims: [gum(true, upper)] });
  add({ name: 'gumD', box: [-300, 300, 795, 1070, 1340, 1710], cell: 6, tris: 2200, skin: 'egg', art: (x, y, z) => one('gum', [clamp(atan2(x, z - C) * 118, -182, 182), clamp((y - line([[-1.6, 836], [-0.8, 868], [-0.35, 915], [0.35, 918], [0.8, 862], [1.6, 836]], atan2(x, z - C))) * 0.85, 2, 107)], { shine: 0.12 }), prims: [gum(false, lower)] });
  const fang = (key, bone, U) => ([x0, y0, x1, y1, r, out]) => {
    const [a, b, c] = root([x0, y0], -24), e = [x1 - 494, y1, c + out], n = r > 14 ? 9 : 7, rings = r > 14 ? 7 : 5, back = (y0 - y1) * 0.06, P = bone === 'egg' ? [[a, b + 14, c - 24], [mix(a, e[0], 0.2), mix(b, y1, 0.24), c - 8], [mix(a, e[0], 0.6), mix(b, y1, 0.62), c + out * 0.72], e] : [[a, b + back, c - 36], [mix(a, e[0], 0.28), mix(b, y1, 0.32), c + out * 0.42], [mix(a, e[0], 0.62), mix(b, y1, 0.7), c + out * 0.96], e],
      Q = curve(P, 6), pts = Array.from({ length: rings }, (_, i) => Q[Math.round((i / (rings - 1)) * (Q.length - 1))]);
    main.push(bar({ name: 'tooth', pts, r: pts.map((_, i) => { const t = i / (rings - 1); return max(0.4, (i ? 1 : 0.72) * r * (1 - t) ** 0.62 * (0.94 + 0.2 * t)); }), n, bone, art: (x, y, z, nn, as, i) => one(key, [4 + min(1, floor(i / (n + 1)) / (rings - 1)) * U, 17 * nn[0]], { shine: 0.25 }) }));
  };
  upper.forEach(fang('fang', 'jaw', 118));
  lower.forEach(fang('fang', 'egg', 118));

  /* ---------- the inside ---------- */
  const lining = (name, bone, nu, nv, from, to, R) => main.push(cloth({ name, cut: false, nu, nv, out: 1, bone: () => ({ [bone]: 1 }), art: (x, y, z) => throat(x, y, z), P: (u, v) => {
    const a = v * 2 * PI, b = mix(from, to, u) * PI, d = [sin(b) * sin(a), -sin(b) * cos(a), -cos(b)]; return R(d, a);
  } }));
  // the egg's own size in a direction, less so much
  const reach = (d, less) => { let a = 0, b = 420; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (egg(d[0] * m, MID + d[1] * m, C + d[2] * m) < -less) a = m; else b = m; } return a; };
  lining('throat', 'egg', 8, 22, 0.0006, 0.56, (d) => { const r = mix(min(244, reach(d, 64)), reach(d, 64), step(0.1, 0.5, d[1])); return [d[0] * r, MID + d[1] * r, C + d[2] * r]; });
  // the roof and the floor of it, forward to the gums
  for (const [bone, s] of [['jaw', -1], ['egg', 1]]) main.push(cloth({ name: 'roof', cut: false, nu: 7, nv: 12, bone: () => ({ [bone]: 1 }), art: (x, y, z) => throat(x, y, z, 0.66), P: (u, v) => {
    const a = mix(-1.5, 1.5, v) * (s < 0 ? 1 : 0.8), b = (s < 0 ? mix(0.95, 2.38, u) : mix(1.62, 2.72, u)) - 0.5 * abs(sin(a)) ** 2 * u, d = [sin(b) * sin(a), s * sin(b) * cos(a), -cos(b)], r = reach(d, 44); return [d[0] * r, MID + d[1] * r, C + d[2] * r];
  } }));
  // skin stretched at the corners of its mouth
  for (const s of SIDES) main.push(cloth({ name: 'web', cut: false, art: (x, y, z, n, as) => ({ ...as, b: as.f, bv: 'front', s: ((q) => [q, clamp(y, rim(SU, q) + 8, max(rim(SU, q) + 9, rim(SL, q) - 10))])(max(z, 1318)) }), nu: 7, nv: 8, out: -s, bone: (u) => ({ jaw: 1 - step(0.12, 0.88, u), egg: step(0.12, 0.88, u) }), P: (u, v) => {
    const z0 = mix(1262, 1452, v), z = z0 - 26 * v * sin(u * PI), top = line(SU.slice().reverse().map(([a, b]) => [a, b]), z0) - 8, low = line(SL, z0) + 10, y = mix(top, low, u); return [s * beside(y, z, -26 - 10 * v), y, z];
  } }));
  // petals: [tile, bone, left, top, right, bottom, z(x, y)]
  for (const [key, bone, l, t, r, b, Z] of [
    ['petUL', 'pUL', 334, 602, 544, 746, (x, y) => 1432 + 86 * step(20, 170, hypot(x - 500, y - 720)) - 14 * sin((x + y) / 22)],
    ['petUR', 'pUR', 440, 598, 650, 761, (x, y) => 1438 + 104 * step(20, 190, hypot(x - 480, y - 700)) + 6 * sin((x - y) / 18)],
    ['petDR', 'pDR', 466, 776, 661, 924, (x, y) => 1462 + 146 * step(790, 908, y) - 20 * step(560, 650, x) + 6 * sin(x / 14)],
    ['petDL', 'pDL', 311, 728, 616, 924, (x, y) => 1452 + 174 * step(765, 890, y) + 7 * sin(x / 15 + y / 40)],
  ]) main.push(cloth({ name: key, nu: 10, nv: 12, bone: () => ({ [bone]: 1 }), P: (u, v) => { const x = mix(l, r, v), y = mix(t, b, u); return [x - 494, y, Z(x, y)]; }, art: (x, y) => one(key, [x + 494, y]) }));
  /* ---------- the pear ---------- */
  glow.push(part({ name: 'pear', unlit: true, box: [-110, 60, 690, 890, 1400, 1590], cell: 6, tris: 1300, skin: 'pear', art: (x, y) => one('pear', [clamp(x + 494, 398, 548), y]),
    prims: [form((x, y, z) => smin(ball(-22, 800, 1494, 78, 76, 72)(x, y, z), pipe([[-10, 775, 1500], [27, 730, 1516]], [50, 27])(x, y, z), 34))] }));
  main.push(bar({ name: 'stalk', pts: curve([[27, 712, 1516], [32, 694, 1520], [44, 682, 1524], [60, 677, 1526]], 3), r: 4, n: 5, bone: 'pear', art: (x, y) => one('pear', [x + 494, y - 1]) }));
  // honey
  const drip = (bone, x, y0, y1, z, r) => { const n = 5, pts = [0, 0.3, 0.6, 0.8, 0.88, 0.94, 0.98, 1].map((t) => [x, mix(y0, y1, t), z]); main.push(bar({ name: 'honey', pts, r: [0.6, 0.34, 0.26, 0.4, 0.85, 1, 0.7, 0.05].map((k) => k * r), n, bone, art: (xx, y, zz, nn) => one('honey', [mix(6, 54, clamp((y - y0) / (y1 - y0))), 8 * nn[0]], { shine: 0.5 }) })); };
  drip('jaw', -204, 640, 775, before(-204, 700, -20), 6.5);
  drip('jaw', -140, 585, 674, before(-140, 600, -26), 5);
  drip('jaw', -120, 590, 636, before(-120, 600, -30), 4);
  for (const x of [-174, 161]) { const y = 1012, z = before(x, y, 3); drip('egg', x, 950, 1030, z, 6.5); }

  /* ---------- gold spikes ---------- */
  // [x, y, z of its foot, the way it points, how long, how wide its foot]
  for (const [x, y, z, d, l, w] of [[-112, 486, 0, [-0.34, -0.93, 0.32], 56, 27], [123, 486, 0, [0.4, -0.95, 0.2], 60, 27], [104, 412, 1462, [0.4, -0.95, 0.1], 46, 23], [198, 486, 1430, [0.6, -0.7, -0.1], 40, 20], [236, 556, 1500, [0.85, -0.45, 0.25], 50, 25], [288, 650, 1380, [0.9, -0.5, -0.1], 28, 15], [-198, 500, 1330, [-0.8, -0.6, -0.2], 36, 18]]) {
    const p = [x, y, z || before(x, y)], n = 7, rows = [[-6, w], [3, w * 0.62], [10, w * 0.42], [l * 0.55, w * 0.2], [l, 0.4]];
    main.push(lathe({ name: 'spike', o: p, dir: d, n, profile: rows, bone: 'jaw', art: (a, b, c, nn, as, i) => { const k = floor(i / (n + 1)), q = floor(k / 2) + (k % 2); return one('spike', [[8, 34, 50, 88, 112][min(4, q)], 15 * nn[0]], { shine: 0.35 }); } }));
  }

  /* ---------- briars, as they are painted from the side ---------- */
  const S2 = (P) => P.map(([x, y, r = 14, out]) => [1000 + x / 2, 340 + y / 2, r, out]),
    briar = (s, P, { fine = 2, n = 6, skin } = {}) => {
      // out: how far he reaches to that side there; without it, they lie on him
      const Q = curve(S2(P).map(([z, y, r, out]) => { const on = beside(clamp(y, 420, 1100), clamp(z, 1100, 1660)) + r * 0.45; return [s * (out ?? on), y, z, r]; }), fine), m = Q.map((q) => q.slice(0, 3));
      main.push(bar({ name: 'briar', pts: m, r: Q.map((q) => q[3]), n, bone: skin ?? 'egg', art: (x, y, z, nn, as, i) => ({ f: [20 + ((floor(i / (n + 1)) * 24) % 300), -36 * nn[1]], view: 'root', b: [20 + ((floor(i / (n + 1)) * 24) % 300), -36 * nn[1]], bv: 'root', s: [z, y], sv: 'vine' }) }));
      return Q;
    },
    prick = (s, x, y, out, dz, dy, l = 20, r = 6) => { const z = 1000 + x / 2, Y = 340 + y / 2, X = s * (out ?? beside(clamp(Y, 420, 1100), clamp(z, 1100, 1660)) + 8), p = [X, Y, z], q = [X + s * l * 0.5, Y + dy * l, z + dz * l]; main.push(bar({ name: 'prick', pts: [p, p.map((v, i) => mix(v, q[i], 0.4)), q], r: [r, r * 0.55, 0.3], n: 4, bone: 'egg', art: (a, b, c, nn, as, i) => one('spike', [[30, 70, 112][min(2, floor(i / 5))], 12 * nn[1]], { shine: 0.3 }) })); };
  for (const s of SIDES) {
    // up his flank from between two roots, to a curl
    briar(s, [[640, 1530, 25], [595, 1430, 25], [545, 1330, 22], [508, 1245, 20], [520, 1185, 16], [545, 1125, 14], [500, 1060, 13], [440, 1035, 13], [396, 1000, 12], [382, 945, 9], [408, 885, 9], [452, 850, 9], [482, 800, 8], [482, 755, 7.5], [520, 718, 7], [582, 705, 6.5], [624, 738, 6], [615, 776, 5.5], [578, 784, 4.5], [556, 766, 2]]);
    briar(s, [[520, 718, 5], [516, 690, 4], [488, 668, 1]], { n: 4 });
    briar(s, [[585, 706, 5], [620, 692, 4], [632, 655, 1]], { n: 4 });
    briar(s, [[545, 1125, 13], [600, 1096, 11], [660, 1080, 9], [720, 1090, 8], [790, 1108, 6], [845, 1100, 5], [848, 1072, 4], [820, 1060, 2]]);
    briar(s, [[655, 1085, 8], [690, 1050, 6], [670, 1015, 4], [636, 990, 1]], { n: 5 });
    briar(s, [[505, 1240, 15], [440, 1232, 13], [372, 1190, 11], [312, 1130, 10], [286, 1060, 9], [292, 995, 9], [320, 930, 8], [356, 908, 7], [376, 935, 6], [362, 985, 3]]);
    // and away from him, in loops
    briar(s, [[440, 1035, 12], [350, 1010, 17, 262], [292, 978, 17, 276], [252, 925, 17, 290], [236, 875, 15, 304], [246, 815, 14, 318], [236, 752, 13, 330], [190, 700, 12, 334], [132, 688, 10, 338], [80, 722, 8, 342], [58, 778, 6, 344], [30, 790, 4, 340], [0, 770, 1.5, 334]]);
    briar(s, [[120, 690, 7, 338], [80, 745, 6, 330], [88, 815, 5, 322], [116, 848, 4, 318], [122, 826, 2, 316]], { n: 5 });
    briar(s, [[372, 1190, 9], [262, 1155, 8, 214], [205, 1088, 8, 232], [172, 1030, 8, 244], [168, 950, 3, 250]], { n: 5 });
    briar(s, [[215, 1100, 6, 230], [168, 1132, 6, 240], [152, 1190, 5, 246], [178, 1202, 3, 246], [188, 1185, 1.5, 244]], { n: 4 });
    for (const [x, y, o, dz, dy, l] of [[245, 700, 334, 0, -1, 20], [262, 835, 312, 0.8, -0.8, 24], [215, 870, 308, -0.8, -0.6, 20], [150, 690, 338, -0.5, -1, 22], [245, 985, 290, -1, -0.3, 18], [520, 1050, null, 0.4, -1, 20], [465, 1040, null, -0.2, -1, 14]]) prick(s, x, y, o, dz, dy, l);
  }
  // the tall one stands off his right side, and only there
  briar(-1, [[262, 905, 13, 296], [285, 880, 17, 300], [318, 830, 21, 302], [330, 760, 22, 300], [338, 690, 21, 304], [372, 622, 19, 300], [430, 570, 17, 292], [482, 532, 16, 284], [516, 480, 14, 274], [520, 440, 14, 266], [508, 370, 13, 258], [508, 320, 12, 252], [536, 280, 11, 244], [570, 264, 11, 236], [625, 262, 10, 222], [685, 262, 9, 206], [725, 236, 8, 196], [744, 184, 6, 190], [776, 134, 1.5, 186]], { n: 7 });
  briar(-1, [[548, 275, 9, 242], [540, 222, 8, 250], [520, 172, 7, 258], [488, 152, 5, 264], [462, 130, 4, 270], [455, 106, 1.5, 272]], { n: 5 });
  briar(-1, [[496, 154, 4.5, 263], [458, 164, 4, 272], [448, 194, 3, 276], [466, 214, 1.5, 274]], { n: 4 });
  briar(-1, [[640, 262, 7, 220], [660, 235, 5, 224], [668, 192, 1, 226]], { n: 4 });
  briar(-1, [[500, 522, 13, 284], [590, 512, 10, 286], [642, 502, 9, 286], [690, 468, 8, 284], [714, 422, 7.5, 280], [708, 378, 7, 276], [742, 344, 6, 270], [792, 328, 4.5, 262], [820, 356, 1.5, 262]], { n: 5 });
  briar(-1, [[706, 376, 5.5, 276], [660, 346, 5, 282], [610, 346, 4.5, 288], [592, 370, 3.5, 290], [602, 392, 1.5, 290]], { n: 4 });
  briar(-1, [[560, 514, 10, 286], [606, 524, 9, 290], [632, 552, 8, 292], [626, 588, 6, 294], [588, 608, 2, 292]], { n: 5 });
  briar(-1, [[690, 468, 6, 284], [726, 446, 4, 286], [764, 434, 1, 286]], { n: 4 });
  briar(-1, [[668, 486, 6, 286], [710, 492, 4, 288], [764, 494, 1, 288]], { n: 4 });
  for (const [x, y, o, dz, dy, l, r] of [[400, 580, 298, 0, -1, 38, 9], [345, 650, 306, -1, -0.8, 30, 10], [500, 330, 256, -1, -0.5, 26, 7], [550, 300, 246, 0, 1, 26, 6], [646, 280, 218, 0.1, 1, 12, 5], [655, 480, 288, 0, -1, 14, 4]]) prick(-1, x, y, o, dz, dy, l, r);

  /* ---------- roots ---------- */
  // each from under him, over a hump and along the ground: [how far out, y, how thick, how far to the side]
  const luck = (n) => { const v = sin(n * 78.233 + 37.719) * 43758.5453; return v - floor(v); }, tall = [0.4, 1, 0.75, 1, 0.55, 0.55, 1, 0.75, 1];
  rig.turn.forEach((deg, i) => {
    const a = (deg * PI) / 180, k = tall[i], w = luck(i + 3) < 0.5 ? -1 : 1, D = [sin(a), cos(a)], E = [cos(a), -sin(a)], put = ([o, y, r, side]) => [D[0] * o + E[0] * side, y, C + D[1] * o + E[1] * side, r],
      up = (y) => mix(1132 - 30, y, 0.35 + 0.65 * k), e = mix(0.86, 1, k),
      P = curve([[110, 1090, 24, 0], [195, up(1062), 27, 8 * w], [262 * e, up(1026), 25, 18 * w], [318 * e, up(1006), 22, 6 * w], [366 * e, up(1032), 19, -22 * w], [402 * e, 1084, 17, -34 * w], [446 * e, 1114, 14.5, -12 * w], [496 * e, 1118, 11.5, 28 * w], [546 * e, 1122, 8, 32 * w], [592 * e, 1118, 5.5, -4 * w], [630 * e, 1126, 3.5, -26 * w], [662 * e, 1120, 1, -14 * w]].map(put), 3),
      bone = (o) => { const t1 = step(130, 230, o), t2 = step(345, 435, o); return { egg: (1 - t1) * 0.85, ground: (1 - t1) * 0.15, [`r${i}a`]: t1 * (1 - t2), [`r${i}b`]: t1 * t2 }; }, out = (p) => p[0] * D[0] + (p[2] - C) * D[1], n = 7,
      skin = (Q, from, to, N) => (x, y, z, nn, as, j) => { const q = floor(j / (N + 1)); return one('root', [clamp(mix(from, to, q / (Q.length - 1)), 2, 636), (nn[1] > 0 ? 1 : -1) * 4 - 40 * (1 - nn[1]) / 2 * w]); },
      tube = (Q, N, from, to, name) => main.push(bar({ name, pts: Q.map((q) => q.slice(0, 3)), r: Q.map((q) => q[3]), n: N, bone: (t) => bone(out(Q[Math.round(t * (Q.length - 1))])), art: skin(Q, from, to, N) })),
      // knots, so that it is no pipe
      fat = P.map((p, j) => [...p.slice(0, 3), p[3] * (1 + 0.13 * sin(j * 2.1 + i) + 0.07 * sin(j * 4.7 + 2 * i))]);
    tube(fat, n, 10 + 40 * luck(i), 600, 'root');
    // what branches off it
    [[12, 1, 110], [16, -1, 125], [22, 1, 95]].forEach(([j, side, l], q) => {
      const p = fat[j], s = side * w, dir = [D[0] * 0.55 + E[0] * s, D[1] * 0.55 + E[1] * s], low = 1128, go = (t, y, bend) => [p[0] + dir[0] * l * t + D[0] * bend, y, p[2] + dir[1] * l * t + D[1] * bend];
      tube(curve([[...p.slice(0, 3), p[3] * 0.5], [...go(0.3, mix(p[1], low, 0.55), 14), p[3] * 0.42], [...go(0.6, low - 4, 2), p[3] * 0.33], [...go(0.85, low - 1, 22), p[3] * 0.2], [...go(1.1, low + 2, 14), 0.8]], 2), 5, 380 + 40 * q, 636, 'rootlet');
    });
    // gold thorns
    for (const [j, side, l] of [[5, 0.3, 34], [7, -0.9, 28], [9, 0.2, 40], [11, 1, 28], [14, -0.7, 26], [19, 0.6, 20]]) {
      const p = fat[j], s = side * w, d = [E[0] * s + D[0] * 0.35, -1 + 0.55 * abs(side), E[1] * s + D[1] * 0.35], h = hypot(...d), q = d.map((v) => v / h), B = bone(out(p)), f = (t) => [0, 1, 2].map((c) => p[c] + q[c] * (p[3] * 0.72 + t * l));
      main.push(bar({ name: 'barb', pts: [f(0), f(0.35), f(1)], r: [l * 0.25, l * 0.13, 0.3], n: 4, bone: () => B, art: (x, y, z, nn, as, v) => one('spike', [[30, 70, 112][min(2, floor(v / 5))], 13 * nn[1]], { shine: 0.35 }) }));
    }
    add({ ghost: true, name: 'shade', box: [min(...P.map((p) => p[0])) - 30, max(...P.map((p) => p[0])) + 30, 970, 1132, min(...P.map((p) => p[2])) - 30, max(...P.map((p) => p[2])) + 30], cell: 12, tris: 100, skin: (x, y, z) => bone(out([x, y, z])), prims: [form(pipe(P.filter((_, j) => j % 3 === 0).map((p) => p.slice(0, 3)), P.filter((_, j) => j % 3 === 0).map((p) => p[3])))] });
  });
  add({ ghost: true, name: 'shade', box: [-310, 310, 395, 1125, 1070, 1720], cell: 20, tris: 100, skin: (x, y, z) => ({ [half(y, z)]: 1 }), prims: [form((x, y, z) => smax(egg(x, y, z), -gap(x, y, z), 10))] });
  return { main, glow };
}
await sculptLocal(import.meta.url, 'maw', make, { shadow: 1300 });
