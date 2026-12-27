// The small creatures of the Tide, to their turnarounds (concept-art/mobs/turnarounds, 9, 13 and 14): Porcelain Hound, Candle Pilgrim, Fledgling.
// Writes js/mesh/tide.js, which js/horde.js fetches with art/foe/tide.webp (python pages.py horde, before this). tools/horde.mjs made the plainer ones that stand in until then.
// They come by the hundred, so they are laid out by hand, ring by ring: every triangle has to be somewhere on purpose.
// Places are the painter's own pixels: [out from the middle (his left is +), down the page, across the side view]. A bone is no bone: js/horde.js poses each
// part in the vertex shader by its number, and by how firmly it belongs there. 7 always means "it glows".
import fs from 'node:fs';
import { pack, save } from './sculpt.mjs';
import { add, sub, unit, cross, dot, mix, rgb, lin } from './raw.mjs';

const { sin, cos, PI, hypot, max, min, abs, round } = Math, TAU = PI * 2;
const MAP = JSON.parse(fs.readFileSync(new URL('./gearmaps.json', import.meta.url), 'utf8')).tide, [WIDE, TALL] = MAP.size, RGB = fs.readFileSync(new URL('./tide.rgb', import.meta.url));
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
// a place on the sheet, kept half a pixel inside its piece
const spot = (key, x, y) => {
  const [X, Y, w, h, l, t, s] = MAP.box[key];
  return [X + max(0.7, min(w - 0.7, (x - l) * s)), Y + max(0.7, min(h - 0.7, (y - t) * s))];
};

class Body {
  // at: the pixel that becomes 0, 0, 0, down the page and across the side view. eyes: for each side it can be seen from, where on the sheet a point of it lies
  constructor(K, [y0, z0], eyes) {
    Object.assign(this, { K, y0, z0, eyes, T: [], count: {} });
  }
  m([x, y, z]) {
    return [x * this.K, (this.y0 - y) * this.K, (z - this.z0) * this.K];
  }
  // three corners { p, n, b, at }. see: from which sides the painter saw it, best first: whichever it faces most is asked
  tri(part, V, o) {
    const [a, b, c] = V.map((v) => this.m(v.p)), f = cross(sub(b, a), sub(c, a));
    if (hypot(...f) < 1e-9) return;
    this.count[part] = (this.count[part] || 0) + 1;
    const n = unit(f), see = o.see ?? 'FSB', w = { F: n[2], B: -n[2], S: abs(n[0]) };
    let eye = see[0], best = -9;
    for (const e of see) if ((w[e] ?? 1) > best + 0.01) { best = w[e] ?? 1; eye = e; }
    const look = (o.eyes ?? this.eyes)[eye];
    this.T.push(V.map((v) => {
      let uv = [0, 0], col = [1, 1, 1];
      if (o.glow) col = v.c ?? rgb(o.glow);
      else {
        uv = v.at ? spot(...v.at) : spot(...look(v.p, v));
        const i = (min(TALL - 1, uv[1] | 0) * WIDE + min(WIDE - 1, uv[0] | 0)) * 3;
        col = [0, 1, 2].map((k) => lin(RGB[i + k] / 255)); // for its pieces, when it breaks
      }
      return { p: this.m(v.p), n: v.n ?? n, b: o.glow ? [7, 1] : v.b ?? [0, 0], uv, col, torn: o.torn ? 1 : 0 };
    }));
  }
  // rows of points, each { p, b?, at?, c? }, joined into a surface. wrap: each row closes on itself. The front of it looks away from `from` (a point), or along `to` (a direction)
  grid(part, R, { wrap, from, to, both, caps = [0, 0], ...o } = {}) {
    const P = R.map((r) => r.map((v) => this.m(v.p))), N = R.map((r) => r.map(() => [0, 0, 0])), k = R[0].length, F = [];
    const out = (c, i) => to ? to : sub(c, from ? this.m(from) : lerp(...[R[i], R[i + 1]].map((r) => r.reduce((s, v) => add(s, this.m(v.p), 1 / r.length), [0, 0, 0])), 0.5));
    for (let i = 0; i < R.length - 1; i++)
      for (let j = 0; j < (wrap ? k : k - 1); j++) {
        const q = (j + 1) % k, A = [i, j], B = [i, q], C = [i + 1, q], D = [i + 1, j];
        for (const t of (i + j) % 2 && !wrap ? [[A, B, D], [B, C, D]] : [[A, B, C], [A, C, D]]) {
          const [a, b, c] = t.map(([y, x]) => P[y][x]), f = cross(sub(b, a), sub(c, a));
          if (hypot(...f) < 1e-9) continue;
          const mid = add(add(a, b), c).map((v) => v / 3), s = dot(f, out(mid, i)) < 0 ? -1 : 1;
          for (const [y, x] of t) N[y][x] = add(N[y][x], f, s);
          F.push(s < 0 ? [t[0], t[2], t[1]] : t);
        }
      }
    // points that lie on one another share a normal: a tip, a seam
    const seen = new Map(), key = (p) => p.map((v) => round(v * 5e3)).join();
    P.forEach((r, i) => r.forEach((p, j) => { const q = key(p); seen.set(q, add(seen.get(q) ?? [0, 0, 0], N[i][j])); }));
    const v = ([y, x], s = 1) => ({ ...R[y][x], n: unit(seen.get(key(P[y][x]))).map((q) => q * s) });
    for (const t of F) {
      this.tri(part, t.map((q) => v(q)), o);
      if (both) this.tri(part, [t[0], t[2], t[1]].map((q) => v(q, -1)), o);
    }
    for (const [on, r, d] of [[caps[0], 0, 1], [caps[1], R.length - 1, -1]])
      if (on) {
        const c = P[r].reduce((s, p) => add(s, p, 1 / k), [0, 0, 0]), n = unit(sub(c, P[r + d].reduce((s, p) => add(s, p, 1 / k), [0, 0, 0])));
        for (let j = 1; j < k - 1; j++) {
          const t = [0, j, j + 1], f = cross(sub(P[r][j], P[r][0]), sub(P[r][j + 1], P[r][0]));
          this.tri(part, (dot(f, n) < 0 ? [0, j + 1, j] : t).map((x) => ({ ...R[r][x], n: unit(add(n, unit(N[r][x]), 0.5)) })), o);
        }
      }
    return this;
  }
  // a limb, a trunk, a candle: rings [x, y, z, half as wide, half as deep, how much of the bone] along a line
  limb(part, rings, k, { bone = 0, turn = 0.5, side = [1, 0, 0], ...o } = {}) {
    const C = rings.map((r) => r.slice(0, 3));
    return this.grid(part, rings.map(([x, y, z, w, d, b = 1], i) => {
      const t = unit(sub(C[min(C.length - 1, i + 1)], C[max(0, i - 1)])), s = unit(sub(side, t.map((q) => q * dot(side, t)))), f = cross(t, s);
      return Array.from({ length: k }, (_, j) => {
        const a = ((j + turn) / k) * TAU;
        return { p: add(add([x, y, z], s, cos(a) * w), f, sin(a) * d), b: [bone, b], at: o.at?.(i, j) };
      });
    }), { wrap: 1, ...o });
  }
  // turned on a lathe, upright: [y, r]
  pot(part, x, z, rings, k, o) {
    return this.limb(part, rings.map(([y, r]) => [x, y, z, r, r]), k, o);
  }
  // a thorn: k sides from around A to a point at B
  thorn(part, A, B, r, k = 3, { bone = 0, b = 1, ...o } = {}) {
    const t = unit(sub(B, A)), s = unit(cross(t, abs(t[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0])), f = cross(t, s), tip = { p: B, b: [bone, b] };
    return this.grid(part, [Array.from({ length: k }, (_, j) => ({ p: add(add(A, s, r * cos((j / k) * TAU + 0.5)), f, r * sin((j / k) * TAU + 0.5)), b: [bone, b] })), Array(k).fill(tip)], { wrap: 1, ...o });
  }
  pack() {
    const M = { p: [], n: [], c: [], j: [], w: [], t: [], i: [] }, had = new Map();
    // what glows comes last: stillModel gives it another material
    for (const t of [...this.T.filter((t) => t[0].b[0] !== 7), ...this.T.filter((t) => t[0].b[0] === 7)])
      for (const v of t) {
        const k = [...v.p.map((q) => round(q * 1e4)), ...v.n.map((q) => round(q * 30)), ...v.uv.map((q) => round(q * 4)), ...v.b, v.torn].join();
        if (!had.has(k)) {
          had.set(k, M.p.length / 3);
          M.p.push(...v.p); M.n.push(...v.n); M.c.push(...v.col); M.j.push(v.b[0], 0, 0, 0); M.w.push(v.b[1], 0, 0, 0); M.t.push(v.uv[0] / WIDE, v.uv[1] / TALL, v.torn, 0);
        }
        M.i.push(had.get(k));
      }
    console.log(M.p.length / 3, 'vertices', M.i.length / 3, 'triangles', process.env.COUNT ? this.count : '');
    const o = pack(M, false);
    // the part, and how much of it, of each: two bytes
    o.b = Buffer.from(M.j.flatMap((j, i) => (i % 4 ? [] : [j, round(M.w[i] * 255)]))).toString('base64');
    return o;
  }
}

/* ---------- the hound: a greyhound of porcelain, mended with gold, iron through its ribs, a censer at its throat ---------- */
// 1 front right, 2 front left, 3 hind right, 4 hind left, 5 head, 6 tail
const hound = (() => {
  const H = new Body(0.00112, [1362, 640], { F: ([x, y]) => ['hF', 1653 + x, y], S: ([, y, z]) => ['hS', z, y], B: ([x, y]) => ['hB', 2272 - x, y] });
  // haunch, waist drawn up like a purse, chest like a keel. [across the side view, top, bottom, half as wide]
  const trunk = [[290, 668, 760, 40], [318, 622, 800, 74], [380, 592, 805, 104], [450, 565, 775, 108], [530, 552, 748, 92], [610, 552, 768, 98], [690, 548, 822, 116], [775, 540, 862, 130], [860, 520, 880, 136], [950, 530, 872, 130], [1020, 590, 832, 104], [1062, 660, 770, 56]],
    at = (z) => { let i = 0; while (i < trunk.length - 2 && trunk[i + 1][0] < z) i++; return lerp(trunk[i], trunk[i + 1], (z - trunk[i][0]) / (trunk[i + 1][0] - trunk[i][0])); },
    // how far out its flank is at y and z
    skin = (y, z) => { const [, t, b, w] = at(z), q = (y - (t + b) / 2) / ((b - t) / 2); return w * Math.sqrt(max(0, 1 - q * q)); };
  H.limb('trunk', trunk.map(([z, t, b, w]) => [0, (t + b) / 2, z, w, (b - t) / 2]), 10, { turn: 0, caps: [1, 1] });
  H.limb('neck', [[0, 640, 975, 98, 108, 0], [0, 545, 1010, 84, 94, 0.3], [0, 455, 1040, 76, 82, 0.7], [0, 370, 1080, 74, 74, 1]], 8, { bone: 5 });
  // down to a gold nose, the brow a step above it
  const face = { F: ([x, y]) => (y > 330 || abs(x) < 70 ? ['hH', 1653 + x, y] : ['hF', 1653 + x, y]), S: H.eyes.S, B: H.eyes.B };
  H.limb('head', [[0, 325, 1052, 44, 44], [0, 322, 1085, 78, 80], [0, 328, 1150, 86, 92], [0, 352, 1210, 80, 88], [0, 390, 1250, 57, 68], [0, 426, 1288, 40, 48], [0, 450, 1320, 31, 30], [0, 451, 1343, 16, 14]], 8, { bone: 5, turn: 0, caps: [1, 1], eyes: face });
  for (const s of [-1, 1]) {
    // ears, out and folded over
    const E = [[[50, 246, 1118], [66, 262, 1140], [90, 322, 1112]], [[92, 233, 1100], [104, 262, 1085], [112, 306, 1094]], [[134, 250, 1078], [138, 276, 1062], [142, 304, 1072]], [[184, 304, 1030], [184, 304, 1030], [184, 304, 1030]]];
    H.grid('ears', E.map((r) => r.map(([x, y, z]) => ({ p: [s * x, y, z], b: [5, 1] }))), { to: [0, 0, 1], both: 1, see: 'FB' });
    // legs: shoulder and thigh lie on the trunk, and the paw turns out over the ground
    const [f, h] = s < 0 ? [1, 3] : [2, 4], leg = (L) => L.map(([x, ...r]) => [s * x, ...r]);
    H.limb('legs', leg([[104, 590, 935, 24, 50, 0.2], [118, 690, 915, 46, 88, 0.45], [112, 795, 902, 50, 92, 0.8], [106, 875, 858, 50, 56, 1], [106, 950, 842, 46, 43], [117, 1060, 848, 36, 34], [116, 1160, 853, 34, 32], [116, 1185, 853, 42, 41], [116, 1212, 856, 38, 37], [120, 1262, 875, 40, 33], [124, 1312, 915, 50, 34], [128, 1343, 968, 50, 16]]), 7, { bone: f, caps: [0, 1], see: 'FSB' });
    H.limb('legs', leg([[86, 590, 400, 26, 56, 0.2], [98, 680, 385, 60, 95, 0.45], [108, 790, 380, 58, 80, 0.85], [114, 880, 380, 50, 62, 1], [120, 945, 366, 48, 60], [122, 1010, 332, 42, 47], [116, 1078, 264, 33, 42], [114, 1125, 238, 32, 32], [114, 1175, 240, 40, 36], [116, 1235, 246, 32, 28], [126, 1290, 268, 42, 34], [130, 1335, 318, 46, 18]]), 7, { bone: h, caps: [0, 1], see: 'SB' });
    for (const d of [-28, 2, 30]) {
      H.thorn('claws', [s * 128 + d, 1336, 968], [s * 128 + d * 1.15, 1362, 1000 - abs(d) * 0.3], 12, 3, { bone: f, see: 'F' });
      H.thorn('claws', [s * 130 + d, 1338, 318], [s * 130 + d * 1.15, 1362, 346 - abs(d) * 0.3], 12, 3, { bone: h, see: 'S' });
    }
    // gold at the elbow and over the knee
    H.thorn('gold', [s * 120, 930, 818], [s * 128, 872, 768], 24, 3, { bone: f, see: 'S' });
    H.thorn('gold', [s * 130, 960, 405], [s * 138, 902, 440], 32, 3, { bone: h, see: 'S' });
    // iron ribs, standing off the skin, each with a ridge
    for (const L of [[[632, 588], [612, 640], [620, 700]], [[690, 590], [664, 665], [676, 750]], [[742, 606], [712, 680], [728, 768]], [[790, 625], [758, 695], [786, 778]]]) {
      const r = (d, o) => L.map(([z, y], i) => ({ p: [s * (skin(y, z) + (i === 2 ? 0 : o)), y, z + d], at: ['hS', 762 + d * 0.4, 650 + i * 40] }));
      const R = [r(-9, 0), r(0, 20), r(9, 0)];
      H.grid('ribs', R[0].map((_, i) => R.map((q) => q[i])), { to: [s, 0, 0] });
    }
    // the plate over its shoulders: spine, flank, hem
    const PL = [[[625, 535], [625, 548], [628, 556]], [[690, 520], [692, 552], [702, 590]], [[752, 512], [762, 560], [776, 626]], [[805, 490], [822, 535], [832, 590]], [[862, 452], [875, 510], [890, 588]], [[912, 462], [930, 545], [935, 664]], [[948, 480], [975, 560], [992, 606]]];
    H.grid('plate', PL.map((r) => r.map(([z, y], i) => ({ p: [i ? s * (max(skin(max(y, at(z)[1] + 12), z), i === 1 ? 52 : 0) + (i === 1 ? 14 : 22)) : 0, y, z] }))), { from: [0, 700, 800], see: 'S' });
  }
  // its collar comes down to a point between its legs
  H.grid('collar', [[-150, 588, 985, 668, 968], [-98, 634, 1034, 706, 1040], [-48, 668, 1064, 752, 1076], [0, 690, 1078, 822, 1070], [48, 668, 1064, 752, 1076], [98, 634, 1034, 706, 1040], [150, 588, 985, 668, 968]].map(([x, y, z, Y, Z]) => [{ p: [x, y, z] }, { p: [x * 1.02, Y, Z] }]), { from: [0, 700, 900], see: 'F' });
  // a crest down its neck and its back, one scale over the next, and down its tail
  const scale = (z, y, Z, Y, w, b = 0) => {
    const v = (x, y, z, q = 0) => ({ p: [x, y, z], b: [b, b === 5 ? 0.3 + 0.7 * max(0, min(1, (460 - y) / 100)) : b === 6 ? min(1, (300 - z) / 220) : 0], at: q ? ['gold', q, q] : ['hS', z, y + 5] });
    const f = v(0, y - 6, z + 24), t = v(0, Y, Z), l = v(-w, y + w * 0.42, z), r = v(w, y + w * 0.42, z);
    H.grid('crest', [[l, l], [f, t], [r, r]], { to: [0, 1, 0], see: 'S' });
    H.tri('crest', [r, l, t], { see: 'S' });
  };
  for (const [z, y, Z, Y, w, b] of [[1066, 292, 1040, 305, 40, 5], [1040, 335, 1012, 330, 46, 5], [1008, 382, 978, 374, 50, 5], [975, 440, 944, 408, 54, 5], [800, 498, 756, 440, 34], [742, 515, 710, 486, 30], [668, 535, 630, 498, 52], [608, 548, 574, 512, 50], [548, 552, 518, 522, 48], [494, 558, 466, 536, 50], [392, 592, 342, 598, 54], [340, 625, 300, 645, 40]]) scale(z, y, Z, Y, w, b);
  H.limb('tail', [[0, 655, 306, 30, 28, 0.05], [0, 720, 274, 27, 24, 0.2], [0, 800, 260, 25, 22, 0.4], [0, 880, 248, 23, 20, 0.55], [0, 950, 226, 20, 18, 0.7], [0, 1010, 172, 17, 15, 0.8], [0, 1036, 118, 14, 12, 0.88], [0, 1005, 78, 11, 9, 0.95], [0, 940, 65, 2, 2, 1]], 5, { bone: 6, see: 'SB' });
  for (const [y, z, Y, Z] of [[690, 268, 700, 246], [755, 254, 762, 232], [830, 240, 842, 220], [905, 226, 926, 204], [972, 196, 988, 172]]) H.thorn('tail', [0, y, z], [0, Y - 6, Z], 17, 3, { bone: 6, b: 0.05 + (y - 655) * 0.0022, see: 'S', eyes: { S: () => ['gold', 0, 0] } });
  // the chain about its neck, three to the censer, and the censer
  const iron = { S: (p, v) => ['chain', 0, 0] }, links = (P, r, k, w) => {
    const L = P.map((p, i) => { const t = unit(sub(P[min(P.length - 1, i + 1)], P[max(0, i - 1)])), s = unit(cross(t, [0.3, 0.2, 1])), f = cross(t, s); return Array.from({ length: k }, (_, j) => ({ p: add(add(p, s, r * cos((j / k) * TAU)), f, r * sin((j / k) * TAU)), b: [5, w], at: ['chain', j % 2 ? 3 : -4, (i % 2 ? 1 : -1) * 44] })); });
    H.grid('chain', L, { wrap: 1, eyes: iron, see: 'S' });
  };
  const loop = [[0, 432, 936], [80, 462, 958], [104, 540, 1012], [72, 605, 1066], [0, 642, 1104], [-72, 605, 1066], [-104, 540, 1012], [-80, 462, 958], [0, 432, 936]];
  links(loop, 15, 4, 0.5);
  for (const [x, z] of [[104, 1100], [-104, 1100], [0, 1200]]) links([[x * 0.06, 640, 1108], [x * 0.55, 800, 1108 + (z - 1108) * 0.5], [x, 974, z]], 6, 3, 0.5);
  const pot = { F: ([x, y]) => ['hC', 1653 + x, y], S: ([, y, z]) => ['hC', 1653 + z - 1104, y], B: ([x, y]) => ['hC', 1653 - x, y] };
  H.pot('censer', 0, 1104, [[826, 5], [848, 30], [872, 42], [880, 36], [908, 40], [928, 74], [966, 100], [978, 109], [992, 98], [1030, 78], [1060, 38], [1092, 56]], 8, { bone: 5, eyes: pot, caps: [0, 1] });
  for (const s of [-1, 1]) H.grid('glow', [[{ p: [s * 31, 352, 1298] }, { p: [s * 47, 337, 1284] }], [{ p: [s * 49, 357, 1277] }, { p: [s * 65, 344, 1252] }]], { from: [0, 380, 1120], glow: 0xffc860 });
  H.pot('glow', 0, 1104, [[884, 38.5], [904, 41.5]], 6, { glow: 0xff8a2c });
  // the censer hangs on the chain: less of it goes with the head
  for (const t of H.T) for (const v of t) if ((v.b[0] === 5 || v.b[0] === 7) && v.p[2] > 0.4 && v.p[1] < 0.62) v.b = [v.b[0], 0.5];
  return H.pack();
})();

/* ---------- the pilgrim: barefoot, bent under his candles, a mask of porcelain in his hood, and a mace with more candles ---------- */
// 1 right leg, 2 left leg, 3 right arm and the mace, 4 left arm, 5 hood and candle
const pilgrim = (() => {
  const P = new Body(0.00134, [1422, 1230], { F: ([x, y]) => ['pF', 505 + x, y], S: ([, y, z]) => ['pS', z, y], B: ([x, y]) => ['pB', 2012 - x, y] });
  P.limb('body', [[0, 768, 1172, 150, 118], [0, 740, 1172, 146, 114], [0, 690, 1184, 168, 134], [0, 610, 1200, 164, 138], [0, 530, 1225, 160, 140]], 10);
  // cloth hung round him: rows of [y, across, half as wide, half as deep, how much lower in front], ragged where it ends. n round, from the front
  const hung = (part, rows, n, o, rag = () => 0) => P.grid(part, rows.map(([y, z, w, d, tip = 0, b], i) => Array.from({ length: n + 1 }, (_, j) => {
    const a = (j / n) * TAU, c = cos(a), s = sin(a), e = i === rows.length - 1 ? 1 : 0;
    return { p: [s * w * (1 + 0.035 * e * (j % 2 ? 1 : -1)), y + tip * c + e * rag(a, j), z + c * d * (1 + 0.05 * e * (j % 2 ? 1 : -1))], b: b && [5, b] };
  })), { from: [0, 1000, 1200], ...o });
  hung('skirt', [[745, 1172, 152, 122], [880, 1180, 196, 150], [1040, 1186, 226, 162], [1290, 1186, 256, 176]], 14, { torn: 1, eyes: { F: ([x, y]) => ['pKF', 505 + x, y], S: ([, y, z]) => ['pKS', z, y], B: ([x, y]) => ['pKB', 2012 - x, y] } });
  // wax and sackcloth over his shoulders, longest in front
  hung('mantle', [[424, 1322, 104, 92, 40, 0.75], [470, 1272, 184, 140, 48, 0.25], [540, 1248, 242, 160, 44], [622, 1240, 286, 172, 26]], 14, {}, (a, j) => 50 * max(0, cos(a)) + (j % 2 ? 26 : -22));
  // candle ends stand in the wax: one is painted well, and does for all
  const stub = { F: ([x, y], v) => ['pF', 505 + x, y] }, end = (part, p, r, h, b, k = 5) => { const o = { bone: b, see: 'F', eyes: { F: ([x, y]) => ['pF', 681 + (x - p[0]) * (22 / r), 462 + (y - p[1] + h) * (45 / h)] } }; P.limb(part, [[p[0], p[1], p[2], r * 1.25, r * 1.25], [p[0], p[1] - h, p[2], r, r]], k, { ...o, caps: [0, 1] }); P.thorn(part, [p[0], p[1] - h + 2, p[2]], [p[0] + 2, p[1] - h - 15, p[2]], 3, 3, { bone: b, see: 'F', eyes: { F: () => ['chain', -7, 0] } }); };
  for (const [x, y, z, r, h] of [[-168, 506, 1325, 28, 48], [172, 500, 1322, 29, 46], [-116, 462, 1190, 27, 56], [112, 456, 1184, 26, 60], [74, 455, 1165, 25, 34], [-62, 446, 1160, 25, 42], [196, 520, 1240, 25, 38]]) end('ends', [x, y, z], r, h, 0);
  // his hood comes to a point behind, and to a brim over the mask. [y, back, front, half as wide, half the opening]
  const hoodRow = ([y, zb, zf, w, open = 0], tail) => Array.from({ length: 11 }, (_, j) => {
    const a0 = open ? Math.asin(min(0.98, open / w)) : 0, a = a0 + (j / 10) * (TAU - 2 * a0), m = (zb + zf) / 2;
    return { p: [sin(a) * w, y - (tail && j === 5 ? 6 : 0), m + cos(a) * (zf - zb) / 2 - (tail && j === 5 ? 34 : 0)], b: [5, 1] };
  });
  P.grid('hood', [hoodRow([266, 1412, 1470, 34]), hoodRow([292, 1352, 1512, 74]), hoodRow([330, 1322, 1550, 92, 14], 1), hoodRow([372, 1320, 1546, 108, 56]), hoodRow([440, 1296, 1520, 124, 72]), hoodRow([505, 1270, 1498, 126, 66]), hoodRow([575, 1300, 1484, 104, 24])], { from: [0, 420, 1430] });
  // what is asleep in it
  P.grid('mask', [[342, 40, 1512, 1488], [385, 62, 1528, 1474], [425, 68, 1531, 1470], [455, 64, 1543, 1470], [490, 54, 1530, 1470], [524, 26, 1512, 1484]].map(([y, w, zf, zs]) => [-1, -0.55, 0, 0.55, 1].map((u) => ({ p: [u * w, y, u ? lerp([zf - 4], [zs], abs(u) === 1 ? 1 : 0.28)[0] : zf], b: [5, 1] }))), { to: [0, 0, 1], see: 'F', eyes: { F: ([x, y]) => ['pH', 510 + x, y] } });
  P.pot('candle', 0, 1437, [[300, 76], [268, 46], [236, 40], [200, 41]], 7, { bone: 5, caps: [0, 1] });
  P.pot('glow', 0, 1437, [[206, 8], [172, 30], [136, 24], [58, 1]], 6, { bone: 7, glow: 0xffa83a });
  for (const s of [-1, 1]) {
    const leg = s < 0 ? 1 : 2, arm = s < 0 ? 3 : 4, X = (L) => L.map(([x, ...r]) => [s * x, ...r]);
    P.limb('legs', X([[96, 890, 1200, 52, 62, 0.8], [148, 1010, 1268, 44, 52, 1], [168, 1092, 1302, 36, 42], [165, 1180, 1258, 32, 40], [160, 1275, 1214, 29, 32], [160, 1345, 1200, 33, 38]]), 7, { bone: leg });
    P.limb('feet', X([[158, 1384, 1140, 26, 30], [162, 1376, 1200, 42, 46], [176, 1394, 1262, 46, 28], [184, 1410, 1345, 46, 11]]), 7, { bone: leg, caps: [1, 1] });
    P.limb('arms', X([[205, 590, 1285, 40, 45, 0.6], [285, 690, 1292, 33, 36], [330, 770, 1330, 28, 33], [372, 848, 1385, 22, 25], [390, 893, 1412, 34, 24], [402, 945, 1432, 36, 18]]), 6, { bone: arm, caps: [0, 1] });
    for (const [x, y, z, X2, Y, Z, r] of s < 0 ? [[-420, 940, 1440, -372, 985, 1482, 14], [-398, 942, 1452, -350, 975, 1488, 14], [-374, 938, 1448, -345, 955, 1470, 13], [-368, 890, 1420, -372, 940, 1478, 14]] : [[424, 938, 1430, 412, 1030, 1462, 13], [402, 942, 1444, 396, 1036, 1482, 13], [378, 938, 1446, 376, 1020, 1480, 12], [362, 895, 1425, 338, 965, 1452, 13]]) P.thorn('hands', [x, y, z], [X2, Y, Z], r, 4, { bone: arm, see: 'F', eyes: { F: ([x, y]) => ['pF', 505 + abs(x), min(y, 1000)] } });
    // his sleeve, longer underneath
    P.limb('sleeves', X([[165, 530, 1272, 58, 78, 0.15], [232, 612, 1286, 66, 82, 0.7], [276, 690, 1292, 66, 74, 1]]), 8, { bone: arm });
    const hem = Array.from({ length: 9 }, (_, j) => { const a = ((j + 0.5) / 8) * TAU, u = cos(a); return [{ p: [s * (276 + u * 50), 690 - u * 40, 1292 + sin(a) * 74], b: [arm, 1] }, { p: [s * (282 + u * 62), 770 - u * 82 + (j % 2 ? 34 : -18), 1290 + sin(a) * 78], b: [arm, 1] }]; });
    P.grid('sleeves', [0, 1].map((i) => hem.map((q) => q[i])), { from: [s * 280, 740, 1292] });
  }
  // what he has on his belt: a reliquary, and bells
  P.limb('belt', [[-190, 826, 1230, 10, 10], [-196, 850, 1230, 34, 36], [-206, 915, 1232, 32, 34], [-208, 945, 1232, 4, 4]], 4, { eyes: { F: ([, y, z]) => ['pS', z - 8, y + 10], S: ([, y, z]) => ['pS', z - 8, y + 10], B: ([, y, z]) => ['pS', z - 8, y + 10] } });
  for (const [x, z, y] of [[214, 1200, 850], [-134, 1030, 950]]) P.pot('belt', x, z, [[y - 4, 8], [y + 10, 20], [y + 40, 25], [y + 58, 36]], 6, { eyes: Object.fromEntries([...'FSB'].map((k) => [k, (p) => ['pB', 2147 + (k === 'S' ? p[2] - z : p[0] - x) * 0.7, p[1] - y + 954]])) });
  // the mace: along its own line through his right hand
  const O = [-395, 925, 1446], U = unit([-0.12, -0.9, 0.44]), V1 = unit(cross(U, [0, 0, 1])), V2 = cross(U, V1), k = 0.86, on = (y, u, v) => add(add(add(O, U, (1000 - y) * k), V1, u * k), V2, v * k);
  const turned = (R, n) => R.map(([y, r]) => Array.from({ length: n }, (_, j) => { const a = ((j + 0.5) / n) * TAU; return { p: on(y, cos(a) * r, sin(a) * r), b: [3, 1], at: ['pM', 2531 + cos(a) * r * 0.92, y] }; }));
  P.grid('mace', turned([[338, 1], [392, 19], [428, 13], [480, 26]], 6), { wrap: 1 });
  P.grid('mace', turned([[478, 24], [480, 86], [504, 84], [508, 28], [618, 30], [626, 38], [642, 30], [1082, 22], [1096, 30], [1132, 42], [1160, 14]], 6), { wrap: 1, caps: [0, 1] });
  for (const a of [0.4, 2, 3.6, 5.1]) {
    const c = [cos(a) * 62, sin(a) * 62], ring = (y, r) => Array.from({ length: 4 }, (_, j) => ({ p: on(y, c[0] + cos(j * PI / 2) * r, c[1] + sin(j * PI / 2) * r), b: [3, 1], at: ['pM', 2466 + cos(j * PI / 2) * 12, y] }));
    P.grid('mace', [ring(482, 21), ring(424, 17)], { wrap: 1, caps: [0, 1] });
    // the scrolls under the dish
    const q = (y, r, w) => [-1, 1].map((e) => ({ p: on(y, c[0] / 62 * r - sin(a) * w * e, c[1] / 62 * r + cos(a) * w * e), b: [3, 1], at: ['chain', e * 4, r - 50] }));
    P.grid('mace', [q(506, 66, 7), q(550, 48, 7), q(590, 56, 7), q(600, 30, 7)], { to: V1 });
  }
  return P.pack();
})();

/* ---------- the fledgling: a choirling not yet grown, all head and wings ---------- */
// 1 right upper wing, 2 left upper, 3 right lower, 4 left lower, 5 what flies after it, 7 halo
const fledge = (() => {
  const F = new Body(0.0013, [735, 1430], { F: ([x, y]) => ['fF', 547 + x, y], S: ([, y, z]) => ['fS', z, y], B: ([x, y]) => ['fB', 2180 - x, y] });
  F.limb('head', [[0, 441, 1552, 14, 16], [0, 456, 1550, 48, 56], [0, 492, 1550, 73, 82], [0, 540, 1558, 84, 97], [0, 585, 1582, 81, 76], [0, 628, 1592, 60, 50], [0, 662, 1594, 16, 14]], 10, { side: [1, 0, 0], turn: 0, caps: [1, 1] });
  F.limb('body', [[0, 562, 1540, 34, 38], [0, 640, 1462, 40, 42]], 6);
  F.limb('body', [[0, 572, 1444, 48, 40], [0, 616, 1424, 88, 62], [0, 690, 1416, 90, 88], [0, 755, 1400, 74, 76], [0, 798, 1372, 64, 60], [0, 852, 1370, 72, 64], [0, 900, 1370, 60, 50]], 8, { caps: [1, 1] });
  for (const s of [-1, 1]) {
    const X = (L) => L.map(([x, ...r]) => [s * x, ...r]);
    F.limb('arms', X([[112, 604, 1430, 16, 18], [122, 646, 1430, 40, 46], [131, 715, 1420, 30, 31], [140, 778, 1405, 25, 26], [150, 806, 1424, 27, 27], [115, 838, 1482, 22, 23], [88, 860, 1528, 17, 18], [72, 900, 1552, 27, 18], [62, 945, 1566, 21, 11]]), 6, { see: 'FS' });
    for (const [x, Y, Z, X2] of [[44, 985, 1572, 26], [62, 1000, 1562, 48], [80, 985, 1552, 74]]) F.thorn('hands', [s * x, 935, 1564], [s * X2, Y, Z], 9, 3, { see: 'F' });
    // one leg hangs lower than the other
    const d = s < 0 ? -46 : 0;
    F.limb('legs', X([[62, 850, 1365, 40, 45], [84, 920, 1400, 40, 50], [94, 985 + d * 0.3, 1465, 35, 38], [88, 1045 + d * 0.5, 1440, 29, 31], [68, 1100 + d * 0.8, 1366, 19, 23], [62, 1150 + d, 1366, 16, 18], [58, 1205 + d, 1385, 25, 17]]), 6, { caps: [0, 1], see: 'FS', eyes: { F: F.eyes.F, S: ([x, y, z]) => ['fS', z, y - d * max(0, min(1, (y - 950) / 200))] } });
    for (const [a, z, y] of [[-30, 1428, 1270], [2, 1440, 1292], [32, 1422, 1264]]) F.limb('feet', [[s * 58 + a * 0.5, 1200 + d, 1390, 11, 11], [s * 58 + a, 1246 + d, z - 14, 9, 10], [s * 58 + a * 1.1, y + d, z, 1, 1]], 3, { see: 'F' });
    F.thorn('feet', [s * 58, 1186 + d, 1375], [s * 60, 1205 + d, 1322], 11, 3, { see: 'S' });
    // the stole: over his shoulders, down his front, and away behind him
    const band = (L, o) => F.grid('stole', L.map(([x, y, z, w, b = 0, ...at]) => [-1, 1].map((e) => ({ p: [s * (x + e * w), y + (at[2] ?? 0) * e, z - (e > 0 ? 8 : 0)], b: [b ? 5 : 0, b], at: at.length ? [at[0], at[1][0] + e * at[1][2], at[1][1] + (at[1][3] ?? 0) * e] : undefined }))), o);
    band([[58, 566, 1440, 26], [74, 610, 1490, 24], [79, 680, 1512, 23], [80, 760, 1492, 22], [86, 852, 1448, 21]], { to: [0, 0.1, 1], see: 'F' });
    band([[90, 850, 1452, 17, 0.1, 'fT', [657, 860, 14, -3]], [150, 932, 1432, 24, 0.3, 'fT', [708, 940, 25, -18], -10], [196, 1000, 1416, 30, 0.6, 'fT', [748, 1010, 30, -14], -10], [226, 1066, 1404, 32, 0.8, 'fT', [776, 1066, 33, -10], -10], [238, 1118, 1398, 30, 1, 'fT', [788, 1118, 30, -4], -8]], { to: [0, 0.1, 1], torn: 1, see: 'F' });
    // a rag of his sleeve streams out
    F.grid('rags', [[[2304, 835], [2302, 868]], [[2345, 858], [2330, 906]], [[2415, 875], [2388, 926]], [[2462, 926], [2425, 978]], [[2525, 942], [2500, 994]]].map((r, i) => r.map(([x, y]) => ({ p: [s * (x - 2180), y, 1395 - i * 28], b: [5, i / 4], at: ['fR', x, y] }))), { to: [0, 0.3, 1], torn: 1, see: 'F' });
    // wings: thickest along the arm, swept back, the top of them leaning away. What the painter saw from behind serves for both sides
    const wing = (key, bone, Q, z0, lean) => F.grid('wings', Q.map(([a, b]) => [0, 0.3, 0.65, 1].map((t) => {
      const [x, y] = lerp(a, b, t), o = x - 2180, mid = (a[1] + b[1]) / 2;
      return { p: [s * o, y, z0 - (o - 60) * 0.42 + (y - mid) * lean + 26 * sin(PI * min(1, t * 1.25 + 0.1)) * max(0, 1 - o / 520)], b: [bone + (s < 0 ? 0 : 1), 1], at: [key, x, y] };
    })), { to: [0, 0.2, 1], torn: 1, see: 'F' });
    wing('fU', 1, [[[2246, 550], [2256, 650]], [[2290, 478], [2335, 682]], [[2322, 392], [2392, 652]], [[2390, 355], [2462, 575]], [[2472, 324], [2545, 522]], [[2560, 288], [2630, 440]], [[2646, 252], [2694, 350]]], 1372, 0.34);
    wing('fD', 3, [[[2244, 645], [2254, 752]], [[2300, 618], [2308, 786]], [[2390, 588], [2380, 802]], [[2482, 594], [2445, 808]], [[2560, 655], [2530, 860]], [[2625, 725], [2595, 890]], [[2692, 795], [2660, 888]]], 1384, 0.4);
  }
  // his skirt is only behind him
  const row = (y, w, z, d, b) => Array.from({ length: 9 }, (_, j) => { const u = j / 4 - 1, a = u * 1.7; return { p: [-sin(a) * w, y, z - cos(a) * d], b: [5, b], at: ['fK', 2180 + u * w * (y > 1050 ? 1.08 : 1.02), min(y, 1232)] }; });
  F.grid('skirt', [row(792, 68, 1370, 62, 0), row(880, 88, 1366, 72, 0.1), row(990, 124, 1350, 92, 0.4), row(1100, 160, 1330, 108, 0.75), row(1240, 192, 1305, 110, 1)], { from: [0, 900, 1400], torn: 1, see: 'B' });
  F.grid('skirt', [[835, 1440, 0], [930, 1452, 0.1], [1040, 1448, 0.4], [1150, 1430, 0.8]].map(([y, z, b]) => [-46, 0, 46].map((x) => ({ p: [x, y, z + (x ? 0 : 14)], b: [5, b], at: ['fL', 548 + x, y] }))), { to: [0, 0, 1], torn: 1, see: 'F' });
  // the halo stands off his head on two wires, thorns all round and the tallest in front
  const ring = (a, r, h) => [sin(a) * r * 1.12, 408 - cos(a) * 20 - h, 1538 + cos(a) * r * 0.95], n = 14, G = 0xff9c30;
  F.grid('halo', [[80, -8], [101, 0], [80, 9]].map(([r, h]) => Array.from({ length: n }, (_, j) => ({ p: ring((j / n) * TAU, r, h) }))), { to: [0, 1, 0], glow: G });
  F.grid('halo', [[80, 9], [76, 0], [80, -8]].map(([r, h]) => Array.from({ length: n + 1 }, (_, j) => ({ p: ring((j / n) * TAU, r, h) }))), { from: [0, 408, 1538], glow: G });
  F.grid('halo', [[101, 0], [80, -8]].map(([r, h]) => Array.from({ length: n + 1 }, (_, j) => ({ p: ring((j / n) * TAU, r, h) }))), { to: [0, -1, 0], glow: G });
  for (let j = 0; j < 8; j++) { const a = (j / 8) * TAU, big = j % 2 ? 1 : 1.5; F.thorn('halo', ring(a, 90, 2), ring(a, 96 + 22 * big, 10 * big), 8, 3, { glow: G }); }
  F.thorn('halo', ring(0, 92, 0), ring(0, 96, 44), 9, 3, { glow: G });
  for (const s of [-1, 1]) F.thorn('body', [s * 38, 478, 1490], [s * 40, 420, 1456], 5, 3, { see: 'F', eyes: { F: () => ['gold', 0, 0] } });
  return F.pack();
})();

save('tide', { hound, pilgrim, fledge });
