// The Archive of Names: the press that prints every name so that it can be struck out. After concept-art/realms/09_archive_of_names/option_c_redacted_rotunda.jpg
import { PI, TAU, add, cos, curve, max, min, mix, sin, unit } from './propkit.mjs';
import { Lump, RIB, SQUARE, both, chain, hoop, plate, ring, rivet, sag, skin, socket, sweep, times } from './propkit2.mjs';

const FE = { tile: 'iron', T: 1.3 }, WORN = { tile: 'worn', T: 0.9 }, BR = { tile: 'brass', T: 0.7 }, RU = { tile: 'rust', T: 0.9 };
// a bar with its corners taken off
const BAR = (w, d, k = 0.055) => [[-w / 2 + k, d / 2], [w / 2 - k, d / 2], [w / 2, d / 2 - k], [w / 2, -d / 2 + k], [w / 2 - k, -d / 2], [-w / 2 + k, -d / 2], [-w / 2, -d / 2 + k], [-w / 2, d / 2 - k]];
// A toothed wheel about z, its middle at the origin
export function gear(g, R, teeth, w, { spokes = 6, rim = 0.2, tile = 'iron', hub = 0.2, bend = 0.12, phase = 0, edge = 'worn' } = {}) {
  const root = R - 0.11, ri = R - rim, P = [], step = TAU / teeth, at = (r, a, z) => [cos(a) * r, sin(a) * r, z];
  for (let k = 0; k < teeth; k++) for (const [f, r] of [[0, root], [0.26, root], [0.36, R], [0.64, R], [0.74, root]]) P.push([phase + (k + f - 0.5) * step, r]);
  P.forEach(([a, r], i) => {
    const [b0, q] = P[(i + 1) % P.length], b = i === P.length - 1 ? b0 + TAU : b0, m = (a + b) / 2, uv = () => g.patch(tile, 0.12, 0.2, 1);
    for (const s of [1, -1]) g.quad([at(ri, a, (s * w) / 2), at(r, a, (s * w) / 2), at(q, b, (s * w) / 2), at(ri, b, (s * w) / 2)], uv(), { n: [0, 0, s] });
    const e = [sin(b) * q - sin(a) * r, cos(a) * r - cos(b) * q, 0], n = unit(e);
    g.quad([at(r, a, -w / 2), at(q, b, -w / 2), at(q, b, w / 2), at(r, a, w / 2)], uv(), { n, c: r === R && q === R ? 1.5 : 1.1 });
    g.quad([at(ri, a, -w / 2), at(ri, b, -w / 2), at(ri, b, w / 2), at(ri, a, w / 2)], uv(), { n: [-cos(m), -sin(m), 0], c: 0.8 });
  });
  for (const s of [1, -1]) ring(g, hoop(ri + 0.03, (s * w) / 2, 32, 'z'), 0.024, { n: 4, tile: edge });
  for (let k = 0; k < spokes; k++) { const a = (k / spokes) * TAU, p = (r, d) => [cos(a + d) * r, sin(a + d) * r, 0]; sweep(g, [p(hub * 0.7, 0), p(mix(hub, ri, 0.35), bend), p(mix(hub, ri, 0.7), bend), p(ri + 0.02, 0)], RIB(R * 0.12, w * 0.62, 0.34), { tile, T: 1, up: [0, 0, 1], cap: false, size: (t) => 1.25 - 0.4 * sin(t * PI) }); }
  g.at({ r: [PI / 2, 0, 0] }, () => g.lathe([[0, -w * 0.95], [hub * 0.55, -w * 0.95], [hub * 0.6, -w * 0.85], [hub, -w * 0.6], [hub, w * 0.6], [hub * 0.6, w * 0.85], [hub * 0.55, w * 0.95], [0, w * 0.95]], { n: 14, ...BR }));
}

const X = 1.55, FRONT = 0.78, BACK = -0.98, CROWN = 4.72;
function frame(g) {
  // what it stands on: a slab of the same stone as the walk, and the iron bed let into it
  g.box([0, 0.12, -0.05], [5.3, 0.24, 4.1], { tile: 'stone', cuts: 5, bevel: 0.05 }).box([0, 0.33, -0.1], [4.5, 0.2, 3.5], { ...FE, bevel: 0.05 });
  for (const x of [-2.05, -1.0, 0, 1.0, 2.05]) for (const z of [1.55, -1.75]) rivet(g, [x, 0.43, z], [0, 1, 0], 0.06, 'worn');
  both((s) => {
    const x = s * X;
    // two posts to a side. Each comes down in a long curve and stands on a claw
    for (const [z, out, d] of [[FRONT, 0.98, 1], [BACK, 0.72, -1]]) {
      const line = curve([[x, 0.52, z + d * out], [x, 0.66, z + d * out * 0.66], [x, 1.12, z + d * out * 0.22], [x, 1.9, z], [x, 3.3, z], [x, CROWN, z]], 4);
      sweep(g, line, BAR(0.36, 0.42), { ...FE, up: (i) => (i < 6 ? [0, 0.6, d] : [0, 0, d]), size: (t) => 1.22 - 0.24 * min(1, t * 2.2) });
      // a rib down its face, rubbed by a hundred years of sleeves
      sweep(g, line.slice(5).map(([a, b, c]) => [a, b, c + d * 0.205]), RIB(0.15, 0.09, 0.3), { ...WORN, up: [0, 0, d], cap: true });
      g.box([x, 0.5, z + d * (out - 0.04)], [0.58, 0.16, 0.5], { ...FE, bevel: 0.05 }); for (const q of [-0.2, 0.2]) rivet(g, [x + q, 0.58, z + d * (out + 0.1)], [0, 1, 0], 0.05, 'brass');
      for (const y of [1.98, 3.32]) g.box([x, y, z], [0.47, 0.17, 0.53], { ...WORN, bevel: 0.04 });
    }
    // what ties the posts of a side together: bars, and wheels of iron between them
    const zm = (FRONT + BACK) / 2, len = FRONT - BACK; for (const [y, h] of [[1.24, 0.26], [3.32, 0.2], [CROWN - 0.12, 0.3]]) g.box([x, y, zm], [0.2, h, len], { ...FE, bevel: 0.03, skip: '+z-z' });
    ring(g, hoop(0.52, 0, 24, 'x').map(([a, b, c]) => [a + x, b + 4.02, c + zm]), 0.062, { n: 6, tile: 'iron', T: 0.8 }); for (let i = 0; i < 4; i++) { const a = PI / 4 + (i * PI) / 2; sweep(g, [[x, 4.02 + sin(a) * 0.14, zm + cos(a) * 0.14], [x, 4.02 + sin(a) * 0.5, zm + cos(a) * 0.5]], SQUARE(0.08, 0.1), { ...FE, up: [1, 0, 0], cap: false }); }
    g.at({ p: [x, 4.02, zm], r: [0, 0, PI / 2] }, () => g.lathe([[0, -0.17], [0.13, -0.15], [0.17, -0.08], [0.17, 0.08], [0.13, 0.15], [0, 0.17]], { n: 12, ...BR }));
    // the bearing the great wheel hangs in
    g.box([s * 1.8, 2.1, -0.1], [0.28, 0.62, 0.62], { ...FE, bevel: 0.08 }).box([s * 1.72, 2.1, zm], [0.16, 0.24, len], { ...FE, bevel: 0.03 });
    // on each corner of the crown, a turned post with a brass head
    for (const z of [FRONT, BACK]) { g.at({ p: [x, CROWN + 0.62, z] }, () => g.lathe([[0.27, 0], [0.27, 0.08], [0.18, 0.14], [0.15, 0.24], [0.2, 0.32], [0.2, 0.4]], { n: 12, ...FE }).lathe([[0.2, 0.4], [0.25, 0.44], [0.25, 0.5], [0.12, 0.56], [0.09, 0.62], [0.19, 0.74], [0.2, 0.84], [0.12, 0.96], [0, 1.02]], { n: 12, ...BR })); }
  });
  // the crown: a beam before and behind, arched under and stepped over, and the nut it holds between them
  for (const [z, d] of [[FRONT, 1], [BACK, -1]]) {
    const under = times(13, (i) => { const t = i / 12, x = mix(-1.36, 1.36, t); return [x, CROWN - 0.34 + 0.42 * Math.sqrt(max(0, 1 - (x / 1.36) ** 2))]; }), top = [[1.92, CROWN - 0.34], [1.92, CROWN + 0.62], [1.3, CROWN + 0.62], [1.16, CROWN + 0.8], [1.0, CROWN + 1.08], [0.6, CROWN + 1.3], [-0.6, CROWN + 1.3], [-1.0, CROWN + 1.08], [-1.16, CROWN + 0.8], [-1.3, CROWN + 0.62], [-1.92, CROWN + 0.62], [-1.92, CROWN - 0.34]];
    plate(g, [...under, ...top], z - 0.21, z + 0.21, { ...FE, bevel: 0.05 });
    const q = z + d * 0.21; sweep(g, times(17, (i) => { const x = mix(-1.36, 1.36, i / 16); return [x, CROWN - 0.24 + 0.42 * Math.sqrt(max(0, 1 - (x / 1.36) ** 2)), q + d * 0.02]; }), SQUARE(0.09, 0.07), { ...WORN, up: [0, 0, d] });
    sweep(g, top.slice(2, 10).map(([x, y]) => [x * 0.96, y - 0.08, q + d * 0.02]), SQUARE(0.1, 0.08), { ...BR, up: [0, 0, d] });
    for (const x of [-1.7, 1.7]) for (const y of [CROWN - 0.18, CROWN + 0.45]) rivet(g, [x, y, q], [0, 0, d], 0.075, 'brass');
  }
  // the maker's plate, with his name gone from it
  const q = FRONT + 0.21; g.box([0, CROWN + 0.72, q + 0.03], [1.78, 0.78, 0.08], { ...WORN, bevel: 0.03 }); g.quad([[-0.82, CROWN + 0.39, q + 0.078], [0.82, CROWN + 0.39, q + 0.078], [0.82, CROWN + 1.05, q + 0.078], [-0.82, CROWN + 1.05, q + 0.078]], g.whole('nameplate'), { n: [0, 0, 1], c: 1.12 });
  for (const x of [-0.84, 0.84]) for (const y of [0.4, 1.04]) rivet(g, [x, CROWN + y, q + 0.07], [0, 0, 1], 0.04, 'brass');
  g.at({ p: [0, 0, (FRONT + BACK) / 2] }, () => { g.box([0, CROWN + 0.28, 0], [1.2, 0.5, 1.4], { ...FE, bevel: 0.06 }); g.lathe([[0.2, CROWN - 0.16], [0.42, CROWN - 0.12], [0.46, CROWN], [0.46, CROWN + 0.6], [0.52, CROWN + 0.66], [0.52, CROWN + 0.76], [0.3, CROWN + 0.84], [0.2, CROWN + 0.86]], { n: 16, ...BR }); });
}
function bed(g) {
  // two rails out towards whoever reads it, on legs that match the posts
  both((s) => {
    g.box([s * 0.86, 1.2, 0.35], [0.2, 0.26, 3.5], { ...FE, bevel: 0.04 }).box([s * 0.86, 1.36, 0.35], [0.12, 0.07, 3.46], { ...WORN, bevel: 0.02 });
    sweep(g, curve([[s * 0.86, 1.1, 1.92], [s * 0.86, 0.8, 1.78], [s * 0.86, 0.58, 1.86], [s * 0.86, 0.46, 1.98]], 3), BAR(0.2, 0.2, 0.03), { ...FE, up: [0, 0, 1] });
    g.box([s * 0.86, 1.2, 2.12], [0.27, 0.33, 0.07], { ...BR, bevel: 0.02 });
  });
  for (const z of [-1.2, 1.7]) g.box([0, 1.16, z], [1.6, 0.13, 0.15], { ...FE });
  // the forme: every name there is, set in metal and locked in its frame
  g.box([0, 1.45, 0.62], [1.98, 0.13, 2.72], { ...FE, bevel: 0.03 }); for (const [x, z, w, d] of [[-0.94, 0.62, 0.12, 2.72], [0.94, 0.62, 0.12, 2.72], [0, 1.93, 1.8, 0.12], [0, -0.69, 1.8, 0.12]]) g.box([x, 1.56, z], [w, 0.13, d], { ...WORN, bevel: 0.025 });
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) { const x0 = -0.88 + i * 0.88, z0 = -0.63 + j * 0.835; g.quad([[x0, 1.562, z0 + 0.835], [x0 + 0.88, 1.562, z0 + 0.835], [x0 + 0.88, 1.562, z0], [x0, 1.562, z0]], g.whole('type', i ? [1, 0, 0, 1] : [0, 0, 1, 1]), { n: [0, 1, 0], c: 1.1 }); }
  // The sheet comes out from under the platen, goes over the end and has been let run down on to the floor
  const P = curve([[0, 1.6, -0.5], [0, 1.605, 0.4], [0, 1.64, 1.1], [0, 1.67, 1.72], [0, 1.66, 2.02], [0, 1.52, 2.2], [0, 1.18, 2.26], [0, 0.7, 2.29], [0, 0.26, 2.36], [0, 0.05, 2.56], [0, 0.04, 2.82], [0, 0.13, 2.96], [0, 0.25, 2.9], [0, 0.24, 2.77], [0, 0.15, 2.76]], 3), run = P.reduce((o, p, i) => (o.push(i ? o[i - 1] + Math.hypot(p[1] - P[i - 1][1], p[2] - P[i - 1][2]) : 0), o), []), all = run.at(-1);
  // it runs through its one painting, and what is past the end of that is bare
  const w = 0.66, wave = (t, j) => 0.02 * sin(t * 13 + j * 1.7) * (j - 2) * 0.5, pt = (i, j) => { const p = P[i], u = (j - 2) / 2; return [u * w * (1 + 0.012 * sin(i * 1.9 + j)) + 0.05 * sin((run[i] / all) * 3), p[1] + (i > 9 ? wave(run[i], j) : 0.012 * Math.abs(u) ** 3), p[2] + (i > 14 ? wave(run[i], j) : 0)]; }, k = run.findIndex((v) => v > 0.75), bare = P.length - 9;
  skin(g, k + 1, 5, pt, { tile: 'paper', T: 1.4, thin: 1, out: () => [0, 1, 0.2] });
  skin(g, bare - k, 5, (i, j) => pt(i + k, j), { uv: (i, j) => g.uv('page', j / 4, (run[i + k] - run[k]) / (run[bare - 1] - run[k])), thin: 1, out: (p) => [0, p[2] < 2.1 ? 1 : 0.5, 0.8], c: 1.08 });
  skin(g, 10, 5, (i, j) => pt(i + bare - 1, j), { tile: 'paper', T: 1.4, thin: 1, out: (p) => [0, 0.3 - p[1] > 0 ? 1 : 0.4, 0.8], c: 0.98 });
}
function works(g) {
  // the tank the ink stands in, along the back of the crown, and the pipe down to the rollers
  g.at({ p: [0, CROWN + 1.2, BACK - 0.42], r: [0, 0, PI / 2] }, () => { g.lathe([[0, -1.3], [0.22, -1.28], [0.38, -1.18], [0.42, -1.08], [0.42, 1.08], [0.38, 1.18], [0.22, 1.28], [0, 1.3]], { n: 18, ...RU }); for (const y of [-0.95, 0, 0.95]) g.lathe([[0.42, y - 0.07], [0.455, y - 0.06], [0.455, y + 0.06], [0.42, y + 0.07]], { n: 18, ...BR }); });
  for (const x of [-0.95, 0.95]) g.box([x, CROWN + 0.7, BACK - 0.3], [0.16, 0.5, 0.4], { ...FE });
  g.at({ p: [-0.62, CROWN + 1.56, BACK - 0.42] }, () => g.lathe([[0.15, 0], [0.15, 0.08], [0.09, 0.1], [0.09, 0.2], [0.16, 0.23], [0.16, 0.28], [0, 0.32]], { n: 10, ...BR }));
  both((s) => { const line = curve([[s * 1.15, CROWN + 1.1, BACK - 0.6], [s * 1.18, CROWN + 0.5, BACK - 0.72], [s * 1.18, 3.4, BACK - 0.55], [s * 1.1, 2.3, BACK - 0.5], [s * 0.86, 1.9, BACK - 0.2]], 4); g.tube(line, 0.085, { n: 8, ...RU }); for (const i of [5, 10]) g.tube([line[i], line[i + 1]], 0.125, { n: 8, ...BR, cap: true }); });
  for (const [y, z, r] of [[1.86, -1.02, 0.17], [2.12, -1.22, 0.13]]) { g.at({ p: [0, y, z], r: [0, 0, PI / 2] }, () => { g.lathe([[r, -0.92], [r, 0.92]], { n: 14, tile: 'ink', T: 1 }).lathe([[0, -0.98], [r, -0.92]], { n: 14, ...BR }).lathe([[r, 0.92], [0, 0.98]], { n: 14, ...BR }); }); }
  both((s) => g.box([s * 1.02, 1.82, -1.12], [0.09, 0.86, 0.46], { ...FE }));
  // it has run over, more than once
  const L = new Lump(907); L.run([[-1.9, CROWN + 0.62, FRONT + 0.16], [-1.4, CROWN + 0.62, FRONT + 0.2], [-1.12, CROWN + 0.84, FRONT + 0.2]], 0.075, 0.08).run([[-1.86, CROWN + 0.63, FRONT], [-1.3, CROWN + 0.64, FRONT]], 0.09, 0.09); for (const [x, l, r] of [[-1.84, 0.72, 0.045], [-1.68, 1.34, 0.06], [-1.52, 0.5, 0.042], [-1.4, 0.98, 0.052], [-1.24, 0.36, 0.04]]) L.drip([x, CROWN + 0.62, FRONT + 0.23], l, r, 0.07); L.cast(g, { cell: 0.036, tris: 900, tile: 'ink', T: 1, look: () => 1 });
  const M = new Lump(911); M.blob([-1.36, 0.43, 1.42], [0.5, 0.03, 0.3], 0.05).blob([-0.98, 0.43, 1.52], [0.3, 0.028, 0.16], 0.05).blob([-1.84, 0.43, 1.24], [0.2, 0.025, 0.14], 0.05); M.cut([0, 0.425, 0], [0, -1, 0]).cast(g, { cell: 0.03, tris: 260, tile: 'ink', T: 1, look: () => 1 });
  // the long bar, its weight, and the chain that holds it up out of the way
  g.at({ p: [X + 0.2, CROWN + 0.1, FRONT + 0.3] }, () => { g.at({ r: [PI / 2, 0, 0] }, () => g.lathe([[0.2, -0.1], [0.2, 0.08], [0.12, 0.12], [0, 0.13]], { n: 12, ...BR })); g.tube([[-0.06, 0.12, 0.05], [0, 0, 0.05], [0.72, -1.5, 0.12]], (t) => 0.07 - 0.02 * t, { n: 7, ...WORN }); g.at({ p: [0.74, -1.54, 0.12], r: [0, 0, 0.45] }, () => g.lathe([[0, -0.26], [0.15, -0.2], [0.2, -0.06], [0.2, 0.08], [0.1, 0.2], [0.07, 0.24]], { n: 12, ...FE })); });
  chain(g, sag([X + 0.84, 3.36, FRONT + 0.42], [X + 0.25, CROWN - 0.2, 0.1], 0.32, 8), { L: 0.2, r: 0.024 });
  // what is waiting: rolls of paper to one side, cases of type to the other
  for (const [x, y, z, l, a] of [[1.62, 0.58, 1.42, 0.62, 0.16], [2.02, 0.4, 1.28, 0.66, -0.06], [1.8, 0.78, 1.0, 0.6, 0.3]]) g.at({ p: [x, y, z], r: [0, a, 0] }, () => g.at({ r: [PI / 2, 0, 0] }, () => { g.lathe([[0.045, -l + 0.02], [0.17, -l], [0.17, -l], [0.17, l * 0.4], [0.17, l * 0.4], [0.045, l * 0.4 - 0.02]], { n: 12, tile: 'paper', T: 1 }); g.lathe([[0.175, -0.2], [0.18, -0.12], [0.175, -0.04]], { n: 12, tile: 'ink', T: 1 }); }));
  for (const [x, y, z, a] of [[-2.22, 0.37, 1.72, 0.2], [-2.18, 0.55, 1.7, -0.08]]) g.at({ p: [x, y, z], r: [0, a, 0] }, () => { g.box([0, 0, 0], [0.72, 0.17, 0.5], { tile: 'wood', T: 0.8, bevel: 0.015 }); g.quad([[-0.32, 0.088, 0.21], [0.32, 0.088, 0.21], [0.32, 0.088, -0.21], [-0.32, 0.088, -0.21]], g.whole('type', [0, 0, 1, 0.65]), { n: [0, 1, 0] }); g.box([0, 0, 0.26], [0.16, 0.05, 0.03], { ...BR }); });
  socket(g, 'ink', [-1.68, CROWN - 0.72, FRONT + 0.25]); socket(g, 'ink', [0, 1.02, 2.3]); socket(g, 'steam', [-0.62, CROWN + 1.9, BACK - 0.42]); socket(g, 'strike', [0, 1.62, 0]);
}
export const ARCHIVE = [(make) => {
  make('archive', 'archivePress', (g) => { frame(g); bed(g); works(g); }, { origin: 'base', reach: 0.9, deep: 0.5 });
  // The platen, its cross and the screw it hangs from: one casting, up and down
  make('archive', 'archivePress', (g) => {
    g.box([0, 0.12, 0], [2.06, 0.24, 1.5], { ...FE, bevel: 0.05, skip: '-y' }).box([0, 0.27, 0], [1.84, 0.08, 1.28], { ...WORN, bevel: 0.03 }); g.quad([[-0.98, 0, -0.7], [0.98, 0, -0.7], [0.98, 0, 0.7], [-0.98, 0, 0.7]], g.whole('type'), { n: [0, -1, 0], c: 0.5 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) { sweep(g, curve([[x * 0.86, 0.32, z * 0.58], [x * 0.5, 0.42, z * 0.34], [x * 0.24, 0.8, z * 0.17], [x * 0.15, 1.12, z * 0.1]], 3), RIB(0.15, 0.2, 0.35), { ...FE, up: [0, 1, 0] }); rivet(g, [x * 0.88, 0.31, z * 0.6], [0, 1, 0], 0.06, 'brass'); }
    // it is kept true by a yoke that rides on all four posts
    for (const z of [0.52, -0.52]) sweep(g, curve([[-1.3, 0.98, z], [-0.7, 1.0, z * 0.8], [0, 1.14, z * 0.5], [0.7, 1.0, z * 0.8], [1.3, 0.98, z]], 4), BAR(0.17, 0.24, 0.035), { ...FE, up: [0, 1, 0] }); both((s) => { g.box([s * 1.32, 0.98, 0], [0.13, 0.36, 1.8], { ...BR, bevel: 0.03 }); });
    g.lathe([[0.18, 0.3], [0.24, 0.42], [0.24, 0.94], [0.34, 1.0], [0.34, 1.24], [0.24, 1.32], [0.2, 1.5], [0.26, 1.56], [0.26, 1.66], [0.17, 1.72]], { n: 14, ...BR }); g.lathe([[0.15, 1.7], [0.15, 4.0]], { n: 12, ...WORN }); g.tube(times(137, (i) => { const a = (i / 8) * TAU; return [sin(a) * 0.155, 1.78 + (i / 136) * 2.0, cos(a) * 0.155]; }), 0.044, { n: 3, tile: 'worn', c: 1.15 });
    // the wheel at the top of the screw
    g.at({ p: [0, 3.9, 0], r: [-PI / 2, 0, 0] }, () => gear(g, 0.78, 24, 0.17, { spokes: 5, rim: 0.24, hub: 0.24 })); g.lathe([[0.17, 4.02], [0.2, 4.08], [0.12, 4.16], [0.16, 4.28], [0.08, 4.4], [0, 4.44]], { n: 12, ...BR });
  }, { part: 'platen', at: [0, 2.16, (FRONT + BACK) / 2], axis: [0, 1, 0], slide: true, range: [-0.52, 0.3], ground: false, reach: 0.6, deep: 0.45 });
  // the great wheel on one side and the flywheel on the other turn together
  make('archive', 'archivePress', (g) => {
    g.at({ p: [-2.22, 0, 0], r: [0, PI / 2, 0] }, () => gear(g, 1.28, 36, 0.24, { spokes: 6, rim: 0.3, hub: 0.27, bend: 0.2 })); g.at({ p: [2.22, 0, 0], r: [0, PI / 2, 0] }, () => { ring(g, hoop(1.12, 0, 36, 'z'), 0.115, { n: 8, tile: 'iron', T: 1 }); for (const z of [-0.1, 0.1]) ring(g, hoop(1.17, z, 36, 'z'), 0.03, { n: 4, tile: 'worn' }); for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU, p = (r, d) => [cos(a + d) * r, sin(a + d) * r, 0]; sweep(g, curve([p(0.16, 0), p(0.45, 0.32), p(0.8, 0.3), p(1.08, 0)], 3), RIB(0.15, 0.13, 0.34), { ...FE, cap: false }); } g.at({ r: [PI / 2, 0, 0] }, () => g.lathe([[0, -0.22], [0.16, -0.2], [0.26, -0.12], [0.26, 0.12], [0.16, 0.2], [0, 0.22]], { n: 14, ...BR })); g.at({ p: [0.86 * cos(0.55), 0.86 * sin(0.55), 0.06], r: [PI / 2, 0, 0] }, () => g.lathe([[0.05, 0], [0.05, 0.1], [0.075, 0.14], [0.085, 0.24], [0.06, 0.34], [0, 0.36]], { n: 9, tile: 'wood', T: 0.6 })); });
    both((s) => g.at({ r: [0, 0, PI / 2] }, () => g.lathe(s > 0 ? [[0.13, 1.8], [0.13, 2.5], [0, 2.54]] : [[0, -2.54], [0.13, -2.5], [0.13, -1.8]], { n: 10, ...WORN })));
  }, { part: 'wheel', at: [0, 2.1, -0.1], axis: [1, 0, 0], range: [-PI, PI], ground: false, reach: 0.4, deep: 0.35 });
  // 36 teeth to 14: it goes round 18/7 as fast, the other way
  make('archive', 'archivePress', (g) => { g.at({ r: [0, PI / 2, 0] }, () => gear(g, 0.53, 14, 0.24, { spokes: 4, rim: 0.2, hub: 0.17, bend: 0, phase: PI / 14 })); g.at({ r: [0, 0, PI / 2] }, () => g.lathe([[0, -0.26], [0.09, -0.24], [0.09, 0.4]], { n: 9, ...WORN })); }, { part: 'pinion', at: [-2.22, 3.52, -1.02], axis: [1, 0, 0], range: [-PI, PI], ground: false, reach: 0.3, deep: 0.35 });
}];
