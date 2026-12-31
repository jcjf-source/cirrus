// The bridges of Admissions and The Stacks that climb all the way, where the shared stations find no level place to stand: the shelf-lined
// passage into the court, and two iron spans. All of it stands outside the railings, over the ink, or lies flat against them.
import { KIT } from './kit.js';
import { mended } from './arrival-rooms.js';
import { cabinet } from './arrival-shelves.js';
import { raw, face, taper, puddle, pile, sconce, clerk, banner, scrolls, tome, links, pick, at, angle, sides, E, DARK, INK, m } from './arrival-parts.js';

const { round, max, floor, cos, sin, PI, abs, hypot } = Math;
const I = DARK.strap, J = DARK.steel, IRON = m('iron', [0.2, 0.185, 0.165]), PLATE = m('iron', [0.115, 0.107, 0.098]), CAP = m('iron', [0.1, 0.094, 0.087]);

// x runs along the bridge, z across it: always out to the south, where the camera is. e: height over the boards at that place
function frame(k, b) {
  const t = angle(b.A, b.C), back = cos(t) < 0, a = back ? t + PI : t, X = (x) => (back ? b.L - x : x), O = back ? b.C : b.A;
  const G = (x) => k.c.lay.ground(...at(b.A, t, X(x))), q = (x, z = 0) => at(O, a, x, z), base = k.y;
  // the broad treads of ground.js: the height of the one at x, and the middle of each
  const p = b.parts.find(([, , y, h]) => abs(y - h) > 0.01), P = b.parts.indexOf(p), l = p && (P === 0 ? 0 : p[0]), u = p && (P === b.parts.length - 1 ? b.L : p[1]), tread = (i) => p[2] + ((p[3] - p[2]) * (i + 0.5)) / b.steps, T = (x) => { const s = p ? ((X(x) - l) / (u - l)) * b.steps : -1; return s < 0 || s >= b.steps ? G(x) : tread(floor(s)); };
  const treads = p ? Array.from({ length: b.steps }, (_, i) => [X(l + ((u - l) * (i + 0.5)) / b.steps), (u - l) / b.steps]) : [];
  return { treads, step: (x, draw) => { const was = k.y; k.y = base + T(x); try { return draw(); } finally { k.y = was; } }, a, q, G, V: (x, z, e) => { const [u, v] = q(x, z); return [u, base + G(x) + e, v]; }, x0: back ? b.L - b.s1 : b.s0, x1: back ? b.L - b.s0 : b.s1, w: b.w, on: (x, draw) => { const was = k.y; k.y = base + G(x); try { return draw(); } finally { k.y = was; } } };
}

// Shelves along the north railing, each on a foot of its own; between them iron arms with struck names; low cases on the other side
export function gallery(k, b) {
  const f = frame(k, b), { q, a, w, on, step: lay } = f, L = f.x1 - f.x0, n = max(2, floor((L - 4) / 15)), step = L / n;
  for (let i = 0; i < n; i++) {
    const x = f.x0 + (i + 0.5) * step, r = pick(i, b.A[0]), h = [7.2, 5.6, 8.4][i % 3], z = -(w + 1.35);
    on(x, () => {
      KIT.foot(k, q(x, z), 10.9, 2.7, a); cabinet(k, q(x, z), a, 10, h, 1.7, i % 2 ? 'holes' : 'books', 3, 0.02);
      for (const s of sides) { sconce(k, q(x + s * 5.02, z + 0.5), a + s * -E, 3.3, 2, 1.25); raw(k, q(x + s * 5.06, z), 0.1, 1.2, 1.2, 1.5, DARK.trim, a); }
      for (const u of [-3.3, 0, 3.3]) sconce(k, q(x + u * 1.02, z + 0.86), a, 3.7 + 0.2 * r, 2, 1.1);
      scrolls(k, q(x - 2.6, z), a + E, h + 0.02, 4, 1.0, 0.1); pile(k, q(x + 2.2, z), a, 4, 0.9, h + 0.02, i);
    });
    // what people left against the railing on the way in
    const e = x + step * 0.34; lay(e, () => { for (let j = 0; j < 5; j++) taper(k, q(e + (j - 2) * 0.28, -(w - 0.55 - 0.18 * pick(j, i))), 0, 0.2 + 0.4 * pick(j, i, 2), 0.078, j === 2 ? 1 : 0); puddle(k, q(e, -(w - 0.6)), 0.014, 0.55, i); });
    const y = x - step * 0.2; for (let j = 0; j < 3; j++) lay(y + j * 0.9, () => k.lying(q(y + j * 0.9, w - 0.7 - 0.5 * pick(j, i)), a + pick(i, j) * 5, 0.015, 0.42, j % 2 ? 'print' : 'struck', i + j));
    // to the south nothing higher than a man's chest: a case on corbels, books and candles on its top, now and then a green lamp
    on(x, () => { const c = q(x + step * 0.25, w + 0.78); k.box(c, 4.6, 1.0, -0.9, 0.3, DARK.foot, a); for (const s of sides) k.box(q(x + step * 0.25 + s * 1.7, w + 0.5), 0.4, 1.1, -1.7, 0.85, DARK.foot, a); k.box(c, 4.3, 0.8, -0.6, 1.62, DARK.post, a); for (let j = 0; j < 3; j++) raw(k, q(x + step * 0.25 + (j - 1) * 1.4, w + 1.2), 1.16, 0.04, -0.42, 1.24, DARK.trim, a); k.box(c, 4.56, 1.0, 1.02, 0.09, DARK.cap, a); pile(k, at(c, a, -1.3), a + 0.2, 3, 0.8, 1.11, i); tome(k, at(c, a, 0.35), a - 0.3, 1.11, 0.74, 0.14, i); if (i % 2) clerk(k, at(c, a, 1.4), 1.11, a, 1.2); else for (let j = 0; j < 3; j++) taper(k, at(c, a, 1.1 + j * 0.3, 0.1 * j), 1.11, 0.24 + 0.2 * pick(j, i), 0.075, j === 1 ? 1 : 0); });
    if (i === n - 1) continue; const g = f.x0 + (i + 1) * step; on(g, () => gibbet(k, f, g, -(w + 0.95), i)); // between two of them
  }
  wear(k, f);
}
// Boards made good, on every third tread
function wear(k, { treads, step, q, a, w }) { treads.forEach(([x, l], i) => { if (i % 3 === 1) step(x, () => mended(k, q(x, w * 0.5 * (pick(i, w) - 0.5)), a + E, w * 0.9, l * 0.6, 1, i + round(l))); }); }
// An iron post out of the ink with an arm to either side: a sheet of names on one, a lamp on the other
function gibbet(k, { q, a }, x, z, seed) {
  const V = (u, y, v = 0) => { const [X, Z] = q(x + u, z + v); return [X, k.y + y, Z]; }, H = 7.1; k.box(q(x, z), 0.42, 0.42, -7, H + 7, IRON, a); k.box(q(x, z), 0.8, 0.8, -0.8, 0.5, I, a); k.box(q(x, z), 0.62, 0.62, 0.9, 0.3, J, a); k.box(q(x, z), 0.6, 0.6, H, 0.18, J, a);
  k.bar3(V(-1.9, H - 0.4), V(1.9, H - 0.4), 0.16, 0.2, IRON); for (const s of sides) { k.beam(Array.from({ length: 7 }, (_, i) => { const t = (i / 6) * PI / 2; return V(s * (0.2 + 1.3 * (1 - cos(t))), H - 0.5 - 1.3 * (1 - sin(t))); }), 0.13, 0.12, IRON, { up: [-sin(a), 0, cos(a)] }); }
  banner(k, q(x, z + 0.36), a, 2.0, 3.0, 3.1, H - 0.3, seed % 2 ? 'print' : 'struck', seed + 3); sconce(k, q(x, z + 0.21), a, 1.35, 2, 1.1);
}

// An iron bridge: plated parapets with straps, a riveted truss that stands up on the north side and hangs down on the south
export function span(k, b) {
  const f = frame(k, b), { q, V, a, w, on, step } = f, n = 2 * round((f.x1 - f.x0 - 3) / 8), d = (f.x1 - f.x0 - 3) / n, X = (i) => f.x0 + 1.5 + i * d, N = [-sin(a), 0, cos(a)];
  k.overhead(() => {
    const bar = (A, B, W, H, c = IRON) => k.bar3(A, B, W, H, c), rod = (A, B, W, H, c = J) => { const up = abs(B[1] - A[1]) > 3 * hypot(B[0] - A[0], B[2] - A[2]), F = (P) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => (up ? [P[0] + (s * H * cos(a) - t * W * sin(a)) / 2, P[1], P[2] + (s * H * sin(a) + t * W * cos(a)) / 2] : [P[0] - (s * W * sin(a)) / 2, P[1] + (t * H) / 2, P[2] + (s * W * cos(a)) / 2])); k.prism(F(A), F(B), c, { b: 0 }); }, plate = (x, z, y, s, c = I) => on(x, () => { const [cx, cz] = q(x, z); k.box([cx, cz], 0.92, 0.12, y - 0.42, 0.84, c, a); for (const u of [-0.3, 0.3]) for (const v of [-0.26, 0.26]) { const p = q(x + u, z + s * 0.06); k.rivet([p[0], k.y + y + v, p[1]], [N[0] * s, 0, N[2] * s], 0.05, J); } });
    // parapets: they close round the timber ones
    for (const s of sides) for (let i = 0; i < n; i++) {
      const [x0, x1] = [X(i), X(i + 1)]; for (const v of sides) { const z = s * w + v * 0.19; face(k, [V(x0, z, -0.05), V(x1, z, -0.05), V(x1, z, 1.06), V(x0, z, 1.06)], [N[0] * v, 0, N[2] * v], PLATE); if (v < 0) continue; const y = z + v * 0.025; rod(V(x0, y, 0.1), V(x1, y, 0.1), 0.05, 0.2, IRON); rod(V(x0, y, 0.94), V(x1, y, 0.94), 0.05, 0.16, IRON); rod(V(x0, y, 0.18), V(x1, y, 0.88), 0.04, 0.09); rod(V(x0, y, 0.88), V(x1, y, 0.18), 0.04, 0.09); }
      bar(V(x0, s * w, 1.11), V(x1, s * w, 1.11), 0.5, 0.09, CAP); on(x0, () => { k.box(q(x0, s * w), 0.4, 0.54, -0.1, 1.38, IRON, a); k.box(q(x0, s * w), 0.5, 0.64, 1.28, 0.1, CAP, a); });
    }
    // north: chords, posts, ties, a plate with rivets at every meeting, the ends raked
    const zn = -(w + 0.72), top = 5.4, low = -0.55; for (let i = 0; i < n; i++) {
      const [x0, x1] = [X(i), X(i + 1)], first = i === 0, last = i === n - 1; rod(V(x0, zn, low), V(x1, zn, low), 0.42, 0.42, IRON); if (!first && !last) rod(V(x0, zn, top), V(x1, zn, top), 0.4, 0.36, IRON); if (!first && !last) bar(V(x0, zn, top + 0.2), V(x1, zn, top + 0.2), 0.56, 0.06, I);
      if (first || last) bar(V(first ? x0 : x1, zn, low), V(first ? x1 : x0, zn, top), 0.4, 0.34); else { const up = i < n / 2; bar(V(x0, zn, up ? top : low), V(x1, zn, up ? low : top), 0.12, 0.24, J); if (abs(i + 0.5 - n / 2) < 2) bar(V(x0, zn, up ? low : top), V(x1, zn, up ? top : low), 0.08, 0.16, J); }
      if (!i) continue; bar(V(x0, zn, low), V(x0, zn, top), 0.26, 0.26); plate(x0, zn + 0.24, top - 0.05, 1); rod(V(x0, zn, -0.5), V(x0, w + 0.5, -0.5), 0.3, 0.3, IRON); // and the cross girder it carries
    }
    // south: the same work hung under the boards
    const zs = w + 0.34; for (let i = 0; i < n; i++) { const [x0, x1] = [X(i), X(i + 1)], Y = (j) => -1.0 - 2.1 * sin((PI * j) / n) ** 0.6; bar(V(x0, zs, -0.5), V(x1, zs, -0.5), 0.3, 0.34); bar(V(x0, zs, Y(i)), V(x1, zs, Y(i + 1)), 0.26, 0.26); if (i) { rod(V(x0, zs, -0.5), V(x0, zs, Y(i)), 0.18, 0.18, IRON); plate(x0, zs + 0.17, -0.55, 1); } rod(V(i % 2 ? x0 : x1, zs, -0.6), V(i % 2 ? x1 : x0, zs, Y(i % 2 ? i + 1 : i)), 0.1, 0.16); }
    for (let i = 2; i < n - 1; i += 3) k.whole(() => on(X(i), () => sconce(k, q(X(i), zn + 0.14), a, 2.5, 3, 1.4)));
  });
  const zn = -(w + 0.72); for (let i = 3; i < n - 1; i += 4) { const x = X(i) + d / 2; on(x, () => banner(k, q(x, zn + 0.5), a, 1.75, 2.3, 2.5, 5.3, i % 8 === 3 ? 'struck' : 'print', i)); }
  for (let i = 1; i < n; i += 3) for (const s of sides) { const x = X(i) + 1.4 * s; step(x, () => { for (let j = 0; j < 4; j++) taper(k, q(x + (j - 1.5) * 0.3, s * (w - 0.6 - 0.16 * pick(j, i))), 0, 0.2 + 0.36 * pick(j, i, 5), 0.075, j === 1 ? 1 : 0); puddle(k, q(x, s * (w - 0.62)), 0.02, 0.5, i); }); }
  // the treads are riveted plates, no two of one tone, with a grating let in down the middle of every other one
  k.firm(() => f.treads.forEach(([x, l], i) => step(x, () => {
    const n = 5, b = (2 * w - 0.5) / n, h = l / 2 - 0.07, R = (j) => pick(i, j, b), box = (x0, x1, z0, z1) => [q(x0, z0), q(x1, z0), q(x1, z1), q(x0, z1)];
    for (let j = 0; j < n; j++) {
      const z0 = -w + 0.25 + j * b, z1 = z0 + b;
      if (l > 0.9 && i % 2 === 0 && j === 2) { const [x0, x1] = [x - h + 0.08, x + h - 0.08], V = (u, z) => { const [X, Z] = q(u, z); return [X, k.y + 0.016, Z]; }; k.floor(box(x0, x1, z0, z1), 0.01, ['iron', [0.012, 0.012, 0.014]]); k.card([V(x0, z1), V(x1, z1), V(x1, z0), V(x0, z0)], [0, 0, (x1 - x0) / 2.83, b / 2.83], ['grate', INK.grate], 1); for (const z of [z0, z1]) k.bar(q(x0, z), q(x1, z), 0.09, 0, 0.026, J); continue; }
      const t = 0.75 + 0.75 * R(j); k.floor(box(x - h, x + h, z0 + 0.02, z1 - 0.02), 0.014, ['iron', [0.15 * t, 0.139 * t, 0.126 * t]], { turn: a + (j % 2 ? E : 0) });
      if (l > 0.6) for (const s of sides) for (let r = 0; r < 4; r++) { const p = q(x + s * (h - 0.09), z0 + ((r + 0.5) * b) / 4); k.floor([[-1, 0], [0, -1], [1, 0], [0, 1]].map(([u, v]) => [p[0] + u * 0.05, p[1] + v * 0.05]), 0.019, J, { tone: 1.5 }); }
    }
  })));
  void links;
}
