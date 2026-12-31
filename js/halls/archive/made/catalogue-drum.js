// The catalogue drum and the altar it watches: sheet 04 of Keep It Dark. Eight sides of drawers round a hollow shaft, two galleries, three
// jibs with their fires, a crown of brass ribs open to the stair inside. Its front, with the great drawer pulled out, looks at the altar.
import * as M from './catalogue-tools.js';
const { B, OLD, GILT, IRON, STEEL, STONE, PALE, OAK, NUT, DEEP, BLACK, CAST, INK, E, S, TAU, at, lerp, sides, box2, polar, pick, local, KIT, moulded, motion } = M;
const { cos, sin, tan, PI, round, floor, abs } = Math;

const N8 = 8, STEP = TAU / N8, COS = cos(PI / N8), RED = ['lacquer', INK.cord];
const AP = 4.7, HALF = AP * tan(PI / N8), DECKS = [7.02, 12.02], OUT = 6.2; // to a flat face; half as wide as one; where the galleries lie and end

export function drum(k) {
  const p = [142, -34], unseen = (i) => i > 1.6 && i < 4.4, face = (i) => E + i * STEP, oct = (r) => Array.from({ length: N8 }, (_, i) => at(p, E + (i + 0.5) * STEP, 0, r / COS));
  const band = (y, h, r, c, r2 = r) => k.slab(oct(r), y, h, c, oct(r2)), V = (a) => local(k, p, a);
  // eight boards, mitred, from one radius to another
  const ringed8 = (y, h, r0, r1, c, skip = []) => { const A = oct(r0), Z = oct(r1); for (let i = 0; i < N8; i++) if (!skip.includes(i)) { const j = (i + N8 - 1) % N8; k.slab([A[j], A[i], Z[i], Z[j]], y, h, c); } };
  k.hero('catalogue-drum', (-PI / 2).toFixed(4), () => {
    /* the round stone it stands on: three steps, held by eight sleepers shod with brass */
    const steps = [[6.96, 0.4], [6.5, 0.8], [6.04, 1.2]]; steps.forEach(([r, y], i) => { k.lathe(p, y - 0.4, [[r + 0.02, 0], [r + 0.02, 0.27], [r - 0.03, 0.31], [r, 0.33], [r, 0.38], [r - 0.03, 0.4]], i % 2 ? PALE : STONE, { n: 56 }); const inner = steps[i + 1]?.[0] ?? 4; k.floor(M.ringed(p, r - 0.03, 56), y, ['flag', INK.flag], { holes: [M.ringed(p, inner - 0.2, 40).reverse()], tone: 1.05 }); });
    for (let i = 0; i < N8; i++) { const a = face(i + 0.5), v = V(a); k.bar3(v(0, 0.24, 6.86), v(0, 1.34, 5.36), 0.5, 0.26, OAK); k.box(at(p, a, 0, 6.72), 0.6, 0.46, 0.02, 0.42, B, a); k.box(at(p, a, 0, 5.5), 0.58, 0.34, 1.16, 0.28, B, a); for (const s of sides) for (const [z, y] of [[6.2, 0.86], [6.5, 0.64]]) k.rivet(v(s * 0.14, y, z), [0, 0.8, 0], 0.045, STEEL); }
    /* foot and body */
    band(1.2, 0.34, 5.26, DEEP); band(1.54, 0.12, 5.3, ['iron', INK.iron], 5.2); band(1.66, 0.8, 5.0, DEEP, 4.86); band(2.46, 0.16, 5.06, OAK, 4.98); k.slab(oct(AP - 0.08), 2.5, 7.6, BLACK); ringed8(10.1, 6.1, 3.16, AP - 0.08, BLACK);
    for (let i = 0; i < N8; i++) if (!unseen(i)) for (let j = -4; j <= 4; j++) if (i || abs(j) > 3) k.box(at(p, face(i), j * 0.42, 4.95), 0.13, 0.12, 1.68, 0.78, NUT, face(i)); // the slatted vent under the drawers
    for (let i = 0; i < N8; i++) { // corner posts, three to a corner, on feet that curl out over the stone
      const a = face(i + 0.5), v = V(a), R = AP / COS; for (const [y0, y1] of [[2.4, 6.98], [7.3, 11.98], [12.3, 15.9]]) {
        k.box(at(p, a, 0, R - 0.1), 0.58, 0.5, y0, y1 - y0, NUT, a); if (unseen(i + 0.5)) continue; k.box(at(p, a, 0, R + 0.17), 0.26, 0.1, y0 + 0.2, y1 - y0 - 0.5, CAST([0.42, 0.29, 0.13]), a); for (const s of sides) k.box(at(p, a, s * 0.22, R + 0.13), 0.05, 0.1, y0, y1 - y0, OLD, a);
        moulded(k, at(p, a, 0, R - 0.02), 0.58, 0.56, a, y1 - 0.42, [[0, 0.0], [0.08, 0.05], [0.16, 0.05], [0.24, 0.1], [0.36, 0.12]], OLD); moulded(k, at(p, a, 0, R - 0.02), 0.58, 0.56, a, y0, [[0, 0.06], [0.22, 0.06], [0.3, 0]], OLD); }
      k.beam([[5.02, 3.5], [5.08, 2.9], [5.18, 2.35], [5.4, 1.85], [5.72, 1.5], [6.02, 1.36], [6.2, 1.46], [6.16, 1.62]].map(([z, y]) => v(0, y, z)), 0.5, 0.3, NUT, { up: [cos(a), 0, sin(a)] }); k.beam([[5.2, 3.45], [5.27, 2.92], [5.37, 2.44], [5.57, 1.99], [5.84, 1.68], [6.06, 1.56]].map(([z, y]) => v(0, y, z)), 0.2, 0.09, B, { up: [cos(a), 0, sin(a)] });
    }
    /* drawers: five to a row, three storeys, a small round arch over every column */
    const cols = 5, W = (HALF - 0.27) * 2, dw = W / cols; for (let i = 0; i < N8; i++) for (const [t, [y0, rows, dh]] of [[2.66, 7, 0.52], [7.62, 7, 0.52], [12.62, 5, 0.52]].entries()) {
      const a = face(i), v = V(a), back = i === 5, top = y0 + rows * dh; if ((!i && !t) || (i === 7 && t === 1)) continue;
      if (unseen(i)) { k.card([v(-W / 2, y0, AP + 0.05), v(W / 2, y0, AP + 0.05), v(W / 2, top, AP + 0.05), v(-W / 2, top, AP + 0.05)], [0, 0, cols / 3, rows / 4], ['index-cards', [1.16, 1.02, 0.7]]); continue; } // one picture towards the wall
      for (let j = 0; j < rows; j++) for (let c = 0; c < cols; c++) {
        const x = -W / 2 + c * dw, r = pick(i * 9 + c, j, t), n = floor(pick(j, c + i * 5, t) * 12); if (!i && t === 2 && j > 0 && j < 4 && c > 0 && c < 4) continue;
        if (!back && r > 0.965) { const o = 0.3 + 0.5 * pick(i, j, c); M.pulled(k, at(p, a, 0, AP - 0.06), a, x + dw / 2, y0 + j * dh + 0.015, dw - 0.04, dh - 0.035, o, i * 50 + j * 7 + c, r > 0.985); continue; }
        M.front(k, v, x + 0.02, x + dw - 0.02, y0 + j * dh + 0.015, y0 + (j + 1) * dh - 0.02, AP + 0.03 + 0.035 * r, n, { ink: [1.16, 1.02, 0.7], tone: 0.92 + 0.4 * r, back: AP - 0.1, pull: !back && !t });
      }
      for (let c = 0; c < cols; c++) { const q = at(p, a, -W / 2 + (c + 0.5) * dw, AP); k.sweep(q, a, top, dw / 2 - 0.01, [[0, 0], [0, 0.1], [0.07, 0.1]], OLD, { n: t ? 5 : 6 }); if (c) k.box(at(p, a, -W / 2 + c * dw, AP + 0.02), 0.045, 0.16, y0, top - y0, OAK, a); }
      k.box(at(p, a, 0, AP - 0.02), W, 0.12, top + dw / 2 - 0.02, 0.1, OAK, a); k.box(at(p, a, 0, AP + 0.05), W, 0.2, y0 - 0.14, 0.13, OAK, a);
    }
    /* two galleries on iron knees */
    for (const [g, y] of DECKS.entries()) {
      ringed8(y, 0.12, AP - 0.05, OUT, NUT); ringed8(y - 0.16, 0.18, OUT - 0.3, OUT + 0.02, OAK); ringed8(y - 0.02, 0.06, OUT - 0.02, OUT + 0.06, B); ringed8(y + 0.12, 0.012, AP + 0.25, OUT - 0.25, ['iron', INK.steel]);
      const Z = oct(OUT - 0.12); for (let i = 0; i < N8; i++) {
        const a = face(i + 0.5), v = V(a), r0 = AP / COS + 0.1, r1 = OUT / COS - 0.2, w = r1 - r0; k.beam(Array.from({ length: 8 }, (_, q) => { const t = (q / 7) * (PI / 2); return v(0, y - 0.2 - w * 1.25 * (1 - sin(t)), r0 + w * (1 - cos(t))); }), 0.16, 0.12, IRON, { up: [cos(a), 0, sin(a)] }); k.bar3(v(0, y - 0.24, r0), v(0, y - 0.24, r1), 0.14, 0.12, IRON); k.bar3(v(0, y - 0.2 - w * 1.25, r0), v(0, y - 0.2, r0), 0.14, 0.1, IRON);
        const o = v(0, y - 0.24 - w * 0.42, r0 + w * 0.3); k.tube(Array.from({ length: 12 }, (_, q) => { const t = (q / 12) * TAU, [x, h, z] = [0, sin(t) * 0.19 * w, cos(t) * 0.19 * w]; const u = at([o[0], o[2]], a, x, z); return [u[0], o[1] + h, u[1]]; }), 0.03, OLD, { n: 5, closed: true });
        const A = Z[(i + N8 - 1) % N8], Q = Z[i]; if (unseen(i)) k.bar(A, Q, 0.09, y + 1.0, 0.08, NUT); else if (g || i) KIT.rail(k, A, Q, y + 0.12, 1.02); else for (const [u, e] of [[A, lerp(A, Q, 0.24)], [lerp(A, Q, 0.76), Q]]) KIT.rail(k, u, e, y + 0.12, 1.02);
      }
    }
    for (const [i, y] of [[6, DECKS[0]]]) KIT.ladder(k, at(p, face(i), 0.9, AP + 0.12), face(i), y + 0.12, y < 8 ? 4.9 : 4.2, 0.62); // a way up
    /* the front: an arch of machinery over the great drawer */
    { const a = face(0), v = V(a), q = at(p, a, 0, AP), top = 4.72; k.box(at(p, a, 0, AP - 0.02), 3.1, 0.14, 2.5, 4.3, BLACK, a); k.sweep(q, a, top, 1.62, [[0, -0.1], [0, 0.34], [0.12, 0.42], [0.26, 0.42], [0.36, 0.3], [0.36, -0.1]], OLD, { n: 20 }); k.sweep(q, a, top, 1.7, [[0, -0.05], [0, 0.26], [0.09, 0.26], [0.09, -0.05]], B, { n: 20 }); for (const s of sides) { k.box(at(p, a, s * 1.44, AP + 0.12), 0.36, 0.5, 3.5, top - 3.5, OLD, a); k.box(at(p, a, s * 1.44, AP + 0.14), 0.46, 0.6, top - 0.16, 0.2, B, a); }
      for (let i = 0; i < 5; i++) { const t = -PI / 2 + ((i + 0.5) / 5) * PI, u = at(q, a, sin(t) * 1.44, 0.44); k.rivet([u[0], k.y + top + cos(t) * 1.44, u[1]], [-sin(a), 0, cos(a)], 0.07, GILT); }
      for (let i = -2; i <= 2; i++) k.spindle(v(i * 0.52, 5.0, AP + 0.02), v(i * 0.52, 6.7 - abs(i) * 0.12, AP + 0.02), [[0.1, 0], [0.14, 0.1], [0.1, 0.16], [0.1, 0.8], [0.15, 0.86], [0.1, 1]], STEEL, { n: 8 }); // organ-like pipes behind the wheel
      M.train(k, p, a, 0, [[0, 4.72, 0.98, 32], [0.0, 3.62, 0.12, 8]], 0.14, 0.16, [GILT, STEEL], AP + 0.3); k.tube(Array.from({ length: 22 }, (_, i) => { const t = (i / 22) * TAU; return v(cos(t) * 0.52, 4.72 + sin(t) * 0.52, AP + 0.6); }), 0.045, B, { n: 6, closed: true }); for (let i = 0; i < 6; i++) { const t = (i / 6) * TAU + 0.2; k.tube([v(cos(t) * 0.08, 4.72 + sin(t) * 0.08, AP + 0.58), v(cos(t) * 0.52, 4.72 + sin(t) * 0.52, AP + 0.6), v(cos(t) * 0.66, 4.72 + sin(t) * 0.66, AP + 0.6)], (e) => 0.026 + 0.014 * e, B, { n: 5 }); } k.spindle(v(0, 4.72, AP), v(0, 4.72, AP + 0.7), [[0.07, 0], [0.07, 0.75], [0.15, 0.78], [0.15, 0.95], [0.08, 1], [0, 1]], GILT, { n: 12 });
      great(k, p, a, v); }
    /* south-west, middle storey: the drawers were taken out to let the gears in */
    { const a = face(7), v = V(a); k.box(at(p, a, 0, AP - 0.3), W, 0.1, 7.5, 4.3, BLACK, a); for (const s of sides) k.box(at(p, a, s * (W / 2 - 0.1), AP + 0.02), 0.24, 0.3, 7.5, 4.3, OLD, a); k.sweep(at(p, a, 0, AP), a, 10.25, 1.62, [[0, -0.2], [0, 0.18], [0.22, 0.18], [0.22, -0.2]], OLD, { n: 16 });
      M.train(k, p, a, 0, [[-0.62, 8.5, 0.52, 18], [0.3, 9.32, 0.72, 25], [-0.55, 10.3, 0.58, 20], [0.315, 10.945, 0.5, 17]], 0.15, -0.2, [GILT, B, OLD, B], AP + 0.06); for (const [x, y] of [[-0.62, 8.5], [0.3, 9.32], [-0.55, 10.3], [0.315, 10.945]]) k.spindle(v(x, y, AP - 0.28), v(x, y, AP + 0.26), [[0.07, 0], [0.07, 0.94], [0.04, 1], [0, 1]], STEEL, { n: 8 });
      const q = at(p, a, 0.7, AP + 0.5); k.spindle(v(0.1, 7.72, AP + 0.5), v(1.24, 7.72, AP + 0.5), [[0, 0], [0.4, 0], [0.4, 0.08], [0.27, 0.12], [0.3, 0.3], [0.27, 0.5], [0.3, 0.7], [0.27, 0.88], [0.4, 0.92], [0.4, 1], [0, 1]], STEEL, { n: 18 }); for (const s of sides) k.box(at(q, a, s * 0.66), 0.1, 0.5, 7.14, 0.62, OLD, a); }
    /* the front of the top storey: a dial that counts the cards, and the roll it prints on */
    { const a = face(0), v = V(a), z = AP + 0.1, y = 13.96; k.box(at(p, a, 0, AP + 0.04), 1.86, 0.2, 13.16, 1.5, NUT, a); k.spindle(v(0, y, AP), v(0, y, AP + 0.36), [[0.74, 0], [0.74, 0.55], [0.68, 0.8], [0.6, 0.8], [0.58, 0.5], [0, 0.5]], B, { n: 26 }); for (let i = 0; i < 12; i++) { const t = (i / 12) * TAU; k.bar3(v(cos(t) * 0.42, y + sin(t) * 0.42, z + 0.12), v(cos(t) * 0.55, y + sin(t) * 0.55, z + 0.12), 0.05, 0.05, GILT); } const h = at(p, a, 0, z + 0.2); motion(k, h, y, a, 'spin', -0.05, () => { k.bar3(v(0, y - 0.14, z + 0.2), v(0, y + 0.5, z + 0.2), 0.05, 0.03, STEEL); }); k.spindle(v(-0.72, 14.92, z + 0.2), v(0.72, 14.92, z + 0.2), [[0, 0], [0.07, 0], [0.1, 0.06], [0.16, 0.08], [0.16, 0.92], [0.1, 0.94], [0.07, 1], [0, 1]], ['paper', INK.paper], { n: 14 }); k.leaf((s, t) => v((s - 0.5) * 1.12, 14.98 - t * 0.62, z + 0.36 - 0.1 * t + 0.16 * t * t), 'print', { n: 3, m: 5, seed: 3 }); }
    /* cornice, with a claw of brass over every corner */
    for (const [y, h, r, c] of [[15.86, 0.1, AP + 0.14, OAK], [15.96, 0.1, AP + 0.27, OAK], [16.06, 0.14, AP + 0.36, B], [16.2, 0.72, AP + 0.23, NUT], [16.92, 0.12, AP + 0.4, B], [17.04, 0.11, AP + 0.36, OAK], [17.15, 0.11, AP + 0.5, OAK]]) ringed8(y, h, 3.16, r, c); ringed8(17.26, 0.1, 3.1, AP + 0.55, OAK); // rings, for the shaft stands open
    for (let i = 0; i < N8; i++) { const a = face(i), v = V(a), r = AP / COS + 0.14; for (const x of [-1.2, 0, 1.2]) { k.spindle(v(x, 16.56, AP + 0.18), v(x, 16.56, AP + 0.36), [[0.25, 0], [0.25, 0.5], [0.2, 0.8], [0.15, 0.6], [0.1, 0.6], [0.08, 1], [0, 1]], GILT, { n: 14 }); } const b = face(i + 0.5), u = V(b); k.beam([[r - 0.02, 15.5], [r + 0.16, 15.9], [r + 0.34, 16.2], [r + 0.3, 16.7], [r + 0.46, 17.05], [r + 0.42, 17.42], [r + 0.1, 17.52]].map(([z, y]) => u(0, y, z)), 0.4, 0.16, B, { up: [cos(b), 0, sin(b)] }); }
    /* the open roof: ribs up to a crown, machines between them */
    for (let i = 0; i < 16; i++) { const v = V(face(i / 2)); k.beam([0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => { const q = t * PI / 2; return v(0, 17.34 + sin(q) * 1.42, 2.86 + cos(q) * (i % 2 ? 2.0 : 1.72)); }), i % 2 ? 0.2 : 0.14, 0.17, i % 2 ? B : OLD, { up: [0.01, 1, 0] }); }
    for (let i = 0; i < 7; i++) { const q = at(p, face(i + 0.25), 0, 3.9); k.lathe(q, 17.36, [[0.24, 0], [0.24, 0.1], [0.12, 0.16], [0.12, 0.5], [0.2, 0.56], [0.2, 0.7], [0.1, 0.78], [0.06, 0.98], [0, 1]], i % 2 ? GILT : STEEL, { n: 10 }); }
    ringed8(18.66, 0.2, 2.62, 3.08, OAK); ringed8(18.84, 0.06, 2.56, 3.16, B); ringed8(19.72, 0.1, 2.6, 3.1, OAK); ringed8(19.82, 0.18, 2.5, 3.24, B); for (let i = 0; i < 16; i++) { const a = face(i / 2), r = i % 2 ? 2.86 / COS : 2.86; k.box(at(p, a, 0, r), i % 2 ? 0.3 : 0.12, 0.26, 18.88, 0.86, i % 2 ? NUT : OLD, a); if (!(i % 2)) for (const s of sides) { const v = V(a); k.tube(Array.from({ length: 10 }, (_, j) => { const t = (j / 10) * TAU; return v(s * 0.55 + cos(t) * 0.24, 19.3 + sin(t) * 0.24, r); }), 0.035, GILT, { n: 4, closed: true }); } }
    { const a = face(7), v = V(a), o = [[0.35, 19.14, 0.92, 28], [-0.72, 18.3, 0.44, 13]]; M.train(k, p, a, 0, o, 0.22, 0.3, [GILT, STEEL], 3.5); for (const [x, y] of o) k.spindle(v(x, y, 2.7), v(x, y, 3.85), [[0.1, 0], [0.1, 0.9], [0.17, 0.92], [0.17, 1], [0, 1]], OLD, { n: 10 }); k.section(at(p, a, -0.2, 3.24), a, [[-1.1, 17.36], [1.0, 17.36], [0.75, 18.0], [0.62, 19.2], [0.1, 19.2], [-0.5, 18.5], [-0.98, 18.4]], 0.16, IRON); }
    /* the shaft inside: shelves, a stair winding down, a light somebody left at the bottom */
    k.slab(oct(3.12), 10.2, 0.1, BLACK); for (let i = 0; i < N8; i++) KIT.contents(k, at(p, face(i), 0, 3.12), face(i) + S, 2.5, 10.3, 6.9, 'books', i); k.lathe(p, 10.3, [[0.16, 0], [0.16, 8.0], [0.26, 8.06], [0.2, 8.3], [0, 8.4]], IRON, { n: 10 }); for (let i = 0; i < 26; i++) { const a = i * 0.36; k.slab([at(p, a, -0.1, 0.1), at(p, a, 0.1, 0.1), at(p, a, 0.4, 1.86), at(p, a, -0.4, 1.86)], 10.5 + i * 0.27, 0.06, IRON); } k.tube(Array.from({ length: 27 }, (_, i) => { const q = at(p, i * 0.36, 0, 1.8); return [q[0], k.y + 11.4 + i * 0.27, q[1]]; }), 0.04, B, { n: 5 });
    M.candles(k, at(p, 0.6, 0, 2.4), 5, 3, 10.31); M.candles(k, at(p, 3.4, 0, 2.5), 4, 8, 10.31);
    /* jibs: each carries a fire out over the floor */
    for (const [t, l, y, fire] of [[-1.55, 4.3, 5.2, 1], [1.45, 4.0, 5.9, 1], [-3.55, 3.8, 6.6, 0]]) {
      const a = face(t), v = V(a), q = M.jib(k, at(p, a, 0, AP + 0.5), a, DECKS[1] + 0.34, l); if (fire) M.firepan(k, q, DECKS[1] + 0.5, y, 0.72, 1.7); else M.hook(k, q, DECKS[1] + 0.5, 8.2);
      M.slack(k, v(0.2, DECKS[1] - 0.6, OUT + 0.4), v(0.12, DECKS[1] + 0.3, AP + 0.5 + l * 0.72), 0.9); k.spindle(v(-0.5, DECKS[1] + 0.86, AP + 0.72), v(0.5, DECKS[1] + 0.86, AP + 0.72), [[0, 0], [0.44, 0], [0.44, 0.1], [0.3, 0.14], [0.33, 0.35], [0.3, 0.5], [0.33, 0.65], [0.3, 0.86], [0.44, 0.9], [0.44, 1], [0, 1]], STEEL, { n: 16 }); }
    /* candles where the watch sits, wax down the brass under them */
    for (const [i, y, n] of [[7.5, 7.14, 5], [6.5, 7.14, 4], [0.5, 7.14, 5], [1.5, 7.14, 3], [7.5, 12.14, 4], [5.5, 12.14, 3], [0.5, 12.14, 4]]) { const q = at(p, face(i), 0, OUT / COS - 0.52); M.candles(k, q, n, i * 9 + y, y); }
    // lights on its crown and all along the south galleries: from the overlook, a hundred and forty metres off, they are what one sees of it
    const lit = k.c.flames.length;
    for (let i = 0; i < 8; i++) M.candles(k, at(p, face(i + 0.5), 0, 2.84 / COS), 3 + (i % 3), i * 5 + 2, 20.0);
    for (const [i, y] of [[6, 7.14], [5.5, 7.14], [6, 12.14], [6.5, 12.14], [5, 12.14]]) M.candles(k, at(p, face(i), 0, i % 1 ? OUT / COS - 0.52 : OUT - 0.5), 4, i * 7 + y, y);
    for (const f of k.c.flames.slice(lit)) f[4] = 0; // seen from afar, they take no real light from the front
    /* it was used today */
    M.litter(k, at(p, face(0) + 0.32, 0, 5.5), 4, 0.5, 12, 1.215); M.litter(k, at(p, face(7) + 0.1, 0, 5.4), 3, 0.5, 31, 1.215); k.lying(at(p, face(0) - 0.2, 0.3, 6.3), 0.5, 0.82, 0.5, 'struck', 5);
  });
  // cards from the open drawers, still on their way down
  for (let j = 0; j < 3; j++) { const m = k.c.motions.length; motion(k, p, 9, 0, 'fall', 1, () => { for (let i = 0; i < 4; i++) { const t = E - 0.9 + j * 0.75 + i * 0.35, q = at(p, t, 0, 6.6 + 1.5 * pick(i, j)), b = pick(j, i, 2) * 6, y = 13.4 - i * 3.1 - j; k.leaf((s, u) => { const [x, z] = at(q, b, (s - 0.5) * 0.42, (u - 0.5) * 0.62); return [x, k.y + y + 0.16 * sin(s * 3 + u * 2 + i) + 0.3 * (u - 0.5) * (i % 2 ? 1 : -1), z]; }, i % 2 ? 'struck' : 'print', { n: 3, m: 4, seed: i + j }); } }); k.c.motions[m].animate = (o, time) => { const f = (time * (0.42 + 0.06 * j) + j * 1.03) % 3.1; o.mesh.position.set(0.3 * sin(time * 0.9 + j), -f, 0.3 * cos(time * 0.7 + j * 2)); }; }
  void RED; void polar; void round;
}

// The lowest drawer, 1.4 m out on its runners, with the cards of a whole letter standing in it
function great(k, p, a, v) {
  const w = 2.72, y = 1.9, h = 1.5, z0 = AP - 0.1, z1 = AP + 1.4, V = (x, e, z) => v(x, e, z), t = 0.09; k.box(at(p, a, 0, AP + 0.02), w + 0.34, 0.24, y - 0.16, 0.14, OLD, a); k.box(at(p, a, 0, AP + 0.02), w + 0.34, 0.24, y + h + 0.02, 0.14, OLD, a); for (const s of sides) k.box(at(p, a, s * (w / 2 + 0.1), AP + 0.02), 0.14, 0.24, y - 0.16, h + 0.32, OLD, a); k.box(at(p, a, 0, AP + 0.05), w, 0.05, y, h, ['walnut', INK.black], a);
  k.box(at(p, a, 0, (z0 + z1) / 2), w - 0.14, z1 - z0, y + 0.05, 0.08, OAK, a); for (const s of sides) { k.box(at(p, a, s * (w / 2 - 0.09), (z0 + z1) / 2), t, z1 - z0, y + 0.05, h - 0.24, OAK, a); k.box(at(p, a, s * (w / 2 - 0.02), (z0 + z1) / 2 - 0.05), 0.05, z1 - z0 - 0.1, y + 0.5, 0.16, STEEL, a); for (const z of [0.35, 0.8, 1.2]) k.rivet(V(s * (w / 2 + 0.008), y + 0.58, AP + z), [cos(a) * s, 0, sin(a) * s], 0.035, GILT); k.box(at(p, a, s * (w / 2 + 0.02), AP + 0.62), 0.1, 0.26, y - 0.1, 0.7, NUT, a); } // tray, iron runners, the stops that hold it
  k.box(at(p, a, 0, z1), w, 0.14, y, h, ['walnut', INK.burl], a); for (const [x, e, W, H] of [[0, y, w, 0.12], [0, y + h - 0.12, w, 0.12], [-w / 2 + 0.06, y, 0.12, h], [w / 2 - 0.06, y, 0.12, h]]) k.box(at(p, a, x, z1 + 0.06), W + 0.02, 0.08, e, H, CAST(INK.brass), a); for (const x of sides) for (const e of [0.06, h - 0.06]) k.rivet(V(x * (w / 2 - 0.06), y + e, z1 + 0.1), [-sin(a), 0, cos(a)], 0.035, GILT);
  k.box(at(p, a, 0, z1 + 0.06), 0.86, 0.06, y + 0.84, 0.42, CAST(INK.brass), a); k.card([V(-0.36, y + 0.89, z1 + 0.096), V(0.36, y + 0.89, z1 + 0.096), V(0.36, y + 1.21, z1 + 0.096), V(-0.36, y + 1.21, z1 + 0.096)], [0.42, 0.31, 0.58, 0.345], ['index-cards', INK.one], 1.7);
  k.tube([[-0.46, 0.5, 0.06], [-0.46, 0.48, 0.2], [-0.38, 0.4, 0.25], [0, 0.36, 0.27], [0.38, 0.4, 0.25], [0.46, 0.48, 0.2], [0.46, 0.5, 0.06]].map(([x, e, z]) => V(x, y + e, z1 + z)), (e) => 0.035 + 0.02 * sin(e * PI), CAST(INK.gilt), { n: 8 }); for (const s of sides) k.spindle(V(s * 0.46, y + 0.5, z1 + 0.05), V(s * 0.46, y + 0.5, z1 + 0.13), [[0, 0], [0.12, 0], [0.12, 0.4], [0.07, 1], [0, 1]], B, { n: 12 });
  k.beam([[AP + 1.15, y - 0.02], [AP + 0.95, y - 0.12], [AP + 0.6, 1.62], [AP + 0.5, 1.32]].map(([z, e]) => V(0, e, z)), 0.5, 0.16, IRON, { up: [cos(a), 0, sin(a)] }); for (let i = -2; i <= 2; i++) k.box(at(p, a, i * 0.42, AP + 0.3), 0.18, 0.5, 1.2, 0.56, i % 2 ? IRON : STEEL, a);
  for (let i = 0; i < 16; i++) { if (i === 6 || i === 11) continue; const z = z0 + 0.3 + i * 0.075, H = 0.92 + 0.3 * pick(i, 4), tab = ((i * 5) % 7) / 7 - 0.43; k.box(at(p, a, 0.02 * sin(i * 7), z), w - 0.42, 0.045, y + 0.14, H, ['paper', INK.cream.map((q) => q * (0.72 + 0.4 * pick(i, 8)))], a); k.box(at(p, a, tab * (w - 0.8), z), 0.34, 0.04, y + 0.14 + H, 0.12, i % 5 ? PAPER_TAB : ['lacquer', INK.cord], a); }
  k.leaf((s, t) => { const u = t - 0.3; return V(-0.85 + s * 0.8, y + h + 0.03 - Math.max(0, u) ** 2 * 1.7, z1 - 0.3 + t * 0.62 - Math.max(0, u - 0.3) * 0.3); }, 'struck', { n: 4, m: 8, seed: 2 }); k.leaf((s, t) => V(0.5 + s * 0.5, y + h + 0.1 + 0.4 * (1 - t), AP + 0.75 + 0.12 * t), 'print', { n: 3, m: 4, seed: 4 });
}
const PAPER_TAB = ['paper', INK.paper];

// The altar: a block of drawers under a stone slab, ringed with candles. A register lies open on it and the bowl of the watch is cold
export function altar(k) {
  const p = [120, -34], c8 = (r) => Array.from({ length: 8 }, (_, i) => at(p, (i + 0.5) * STEP, 0, r / COS)); k.hero('altar', 0, () => {
    k.slab(c8(2.48), 0, 0.14, STONE); k.slab(c8(2.44), 0.14, 0.05, PALE, c8(2.4)); k.slab(c8(2.02), 0.19, 0.15, STONE); k.slab(c8(1.98), 0.34, 0.05, PALE, c8(1.94)); const w = 2.3, a = 0;
    moulded(k, p, w, w, a, 0.39, [[0, 0.06], [0.1, 0.06], [0.16, 0.02], [0.2, -0.04]], OLD); k.box(p, w - 0.16, w - 0.16, 0.5, 0.86, DEEP, a);
    for (let i = 0; i < 4; i++) { const f = i * E, V = local(k, p, f), q = at(p, f + E / 2, 0, (w / 2 - 0.1) * Math.SQRT2); k.lathe(q, 0.52, [[0.17, 0], [0.17, 0.07], [0.1, 0.12], [0.13, 0.24], [0.1, 0.36], [0.085, 0.58], [0.12, 0.62], [0.1, 0.66], [0.17, 0.74], [0.17, 0.84]], CAST(INK.brass), { n: 14 });
      for (let x = 0; x < 3; x++) for (let j = 0; j < 2; j++) M.front(k, V, -0.87 + x * 0.58 + 0.015, -0.87 + (x + 1) * 0.58 - 0.015, 0.56 + j * 0.38 + 0.01, 0.56 + (j + 1) * 0.38 - 0.015, w / 2 - 0.02, (x + j * 3 + i * 5) % 12, { tone: 1.1 }); }
    moulded(k, p, w, w, a, 1.34, [[0, 0.02], [0.06, 0.1], [0.1, 0.2], [0.14, 0.22], [0.3, 0.24], [0.34, 0.2]], PALE); k.box(p, w + 0.28, w + 0.28, 1.66, 0.014, ['lacquer', INK.cord], a); M.round4(k, p, w + 0.28, w + 0.28, a, 1.66, [[0, 0], [0.05, 0], [0.05, 0.022], [0, 0.022]], B); for (const f of [0, S]) k.leaf((s, t) => { const q = at(p, f, (s - 0.5) * 0.9, w / 2 + 0.12 + 0.2 * Math.min(1, t * 2.6)); return [q[0], k.y + 1.685 - Math.max(0, t - 0.38) * 0.95, q[1]]; }, 'blank', { n: 2, m: 8, seed: f, ink: INK.linen.map((v) => v * 0.34) });
    k.lathe(p, 1.67, [[0.34, 0], [0.34, 0.05], [0.14, 0.1], [0.12, 0.2], [0.34, 0.3], [0.56, 0.42], [0.6, 0.5], [0.63, 0.52], [0.6, 0.55], [0.52, 0.5], [0.3, 0.37], [0, 0.34]], CAST(INK.gilt), { n: 28 }); for (let i = 0; i < 8; i++) { const q = at(p, i * 2.4, 0.1 * Math.sqrt(i) * 1.3); k.lump([q[0], k.y + 2.06, q[1]], [0.12, 0.07, 0.1], i, i % 4 === 2 ? ['glow', [1.1, 0.22, 0.04]] : ['walnut', INK.black], { detail: 1, base: -0.9 }); } // the bowl, with a few embers left
    M.folio(k, at(p, 0, 0, 0.86), 0, 1.69, 0.92); M.inkwell(k, at(p, 0, 0.72, 0.62), 1.68, 0.4); KIT.stack(k, at(p, 0, -0.82, -0.7), 0.3, 0.5, 0.3, false, 1.68);
    for (const [x, z, n] of [[-0.98, 0.9, 4], [1.0, -0.86, 5], [0.98, 0.98, 2]]) M.candles(k, at(p, 0, x, z), n, x * 9 + z, 1.67); for (let i = 0; i < 8; i++) M.candles(k, at(p, (i + 0.5) * STEP, 0, 2.2), 1 + (i * 3) % 4, i * 13, i % 2 ? 0.2 : 0.2);
  });
}
