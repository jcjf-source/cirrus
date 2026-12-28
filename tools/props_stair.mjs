// The Choir Stair, batch A: what makes the place. After concept-art/realms/04_choir_stair/option_a_rose_window_nave.jpg and the brief in
// concept-art/realms/lamps-and-choir. Everything here is thin, tall and sharp: black stone cut into ribs with the sky between them, brass, tin, leaded glass.
import { PI, TAU, abs, add, cos, cross, curve, hypot, max, min, mix, sin, unit } from './propkit.mjs';
import { Lump, RIB, SQUARE, both, chain, clamp, ears, ease, fold, hoop, plate, pointed, ring, rise, rivet, skin, socket, sweep, times, voussoirs, world } from './propkit2.mjs';

export const GOLD = { tile: 'brass', T: 0.6 }, OLD = { tile: 'oldbrass', T: 0.6 }, TIN = { tile: 'tin', T: 1.1 }, PB = { tile: 'lead', T: 0.5 };
export const STONE = (p, n) => { const k = 0.93 + 0.12 * n[1]; return [k, k, k]; };
// a line round part of a circle in the plane of the window; angles run clockwise from the top
export const arc = (r, a0, a1, n, [x, y] = [0, 0], z = 0) => times(n + 1, (i) => { const a = mix(a0, a1, i / n); return [x + sin(a) * r, y + cos(a) * r, z]; });
export const flat = (P, z = 0) => P.map(([x, y]) => [x, y, z]);
// A sheet of glass: an outline cut from its own piece of the sheet, a little belly in it. Nothing behind it, nothing in front
export function pane(g, P, key, z = 0, { belly = 0.02, c = 1.1 } = {}) {
  const lo = [0, 1].map((k) => min(...P.map((p) => p[k]))), hi = [0, 1].map((k) => max(...P.map((p) => p[k]))), m = [0, 1].map((k) => P.reduce((s, p) => s + p[k], 0) / P.length), at = (p) => g.uv(key, (p[0] - lo[0]) / (hi[0] - lo[0] || 1), 1 - (p[1] - lo[1]) / (hi[1] - lo[1] || 1)),
    o = g.v([...m, z + belly], [0, 0, 1], at(m), { c, thin: 1 }), id = P.map((p) => g.v([...p, z], unit([(p[0] - m[0]) * 0.5, (p[1] - m[1]) * 0.5, 1]), at(p), { c: c * 0.96, thin: 1 }));
  id.forEach((v, i) => g.tri(o, v, id[(i + 1) % id.length]));
}
// a needle: a square spire with crockets up its corners
export function needle(g, [x, y, z], w, h, { tile = 'stone', crockets = 3, tip = 'brass', turn = 0 } = {}) {
  g.at({ p: [x, y, z], r: [0, turn, 0] }, () => {
    const q = w / 2; for (let k = 0; k < 4; k++) { const a = (k * PI) / 2, d = (r, s, yy) => { const X = s * r, Z = r; return [X * cos(a) + Z * sin(a), yy, -X * sin(a) + Z * cos(a)]; }; g.quad([d(q, -1, 0), d(q, 1, 0), d(q * 0.16, 1, h * 0.88), d(q * 0.16, -1, h * 0.88)], g.patch(tile, 0.3, h), { c: 1.05 }); }
    for (let i = 0; i < crockets; i++) { const t = (i + 0.6) / (crockets + 0.5), r = mix(q, q * 0.16, t); for (let k = 0; k < 4; k++) { const a = (k + 0.5) * (PI / 2), R = r * 1.35; g.at({ p: [sin(a) * R, t * h * 0.88, cos(a) * R], r: [0.5, a, 0], s: w * 0.36 }, () => g.lathe([[0, -0.35], [0.3, 0], [0.16, 0.35], [0, 0.7]], { n: 4, tile: 'oldbrass', T: 0.6 })); } }
    g.at({ p: [0, h * 0.86, 0], s: w }, () => g.lathe([[0.16, 0], [0.24, 0.1], [0.12, 0.2], [0.1, 0.3], [0, max(0.6, (h * 0.14) / w)]], { n: 6, tile: tip, T: 0.5 }));
  });
}
// One flue: a cone to stand on, a mouth with a bevelled lip and an ear on either side of it, and an open end one can look down. yaw: which way its mouth looks
export function flue(g, [x, y, z], r, h, { foot = 0.42, yaw = 0, n = 12, tile = 'tin', cut = 0, crush = 0, collar = true, mouth = true, slot = 0 } = {}) {
  g.at({ p: [x, y, z], r: [0, yaw, 0] }, () => {
    const mh = r * 1.35, m0 = foot + r * 0.12, m1 = m0 + mh, open = 2; // how many facets the mouth takes
    const o = { tile, T: 1.1 }, uv = { u: g.R(1), v: g.R(1) };
    // the wall, facet by facet, so that the mouth can be left out of it
    const ringAt = (yy, q, nn = [1, 0], k = 1) => times(n + 1, (i) => { const a = ((i - n / 2) / n) * TAU, top = yy === h && cut ? cut * cos(a) : 0; return g.v([sin(a) * q, yy + top, cos(a) * q], [sin(a) * nn[0], nn[1], cos(a) * nn[0]], g.uv(tile, fold(uv.u + (i / n) * 1.0), fold(uv.v + yy / 1.6)), { c: k }); }), hole = (i) => mouth && abs(i + 0.5 - n / 2) < open / 2 + 0.01,
      band = (A, B, skip) => { for (let i = 0; i < n; i++) if (!skip?.(i)) { g.tri(A[i], A[i + 1], B[i + 1]); g.tri(A[i], B[i + 1], B[i]); } };
    band(ringAt(0, r * 0.3, [1, -0.6], 0.8), ringAt(foot, r, [1, -0.4]));
    band(ringAt(foot, r), ringAt(m0, r)); band(ringAt(m0, r), ringAt(m1, r), hole); const top = ringAt(h, r, [1, 0], 1.08); band(ringAt(m1, r), top);
    // the open end
    const rim = ringAt(h, r, [0, 1], 1.2), rin = ringAt(h, r * 0.86, [0, 1], 1.2), a1 = times(n + 1, (i) => { const a = ((i - n / 2) / n) * TAU; return g.v([sin(a) * r * 0.86, h + (cut ? cut * cos(a) : 0), cos(a) * r * 0.86], [-sin(a), 0, -cos(a)], g.uv('hollow', i / n, 0), { c: 1.2 }); }), a2 = times(n + 1, (i) => { const a = ((i - n / 2) / n) * TAU; return g.v([sin(a) * r * 0.84, h - r * 3 - abs(cut), cos(a) * r * 0.84], [-sin(a), 0.4, -cos(a)], g.uv('hollow', i / n, 1), { c: 0.5 }); });
    band(rim, rin); band(a1, a2); const e = g.v([0, h - r * 3 - abs(cut), 0], [0, 1, 0], g.uv('hollow', 0.5, 0.5), { c: 0.4 }); for (let i = 0; i < n; i++) g.tri(e, a2[i], a2[i + 1]);
    if (mouth) {
      const a = (open / n) * PI, X = sin(a) * r, Z = cos(a) * r;
      g.quad([[-X, m0, Z - r * 0.35], [X, m0, Z - r * 0.35], [X, m1, Z - r * 0.35], [-X, m1, Z - r * 0.35]], g.whole('hollow'), { n: [0, 0, 1], c: 0.7 });
      g.quad([[-X, m0, Z], [X, m0, Z], [X, m0, Z - r * 0.35], [-X, m0, Z - r * 0.35]], g.whole('hollow'), { n: [0, 1, 0] });
      // the upper lip leans in, and a brass bar marks the lower one
      g.quad([[-X, m1 - r * 0.42, Z - r * 0.26], [X, m1 - r * 0.42, Z - r * 0.26], [X, m1 + r * 0.55, Z + r * 0.1], [-X, m1 + r * 0.55, Z + r * 0.1]], g.patch(tile, X * 2, r), { n: [0, -0.25, 1], c: 1.25 });
      both((s) => g.box([s * (X + r * 0.03), (m0 + m1) / 2, Z + r * 0.02], [r * 0.1, mh * 1.15, r * 0.42], { ...GOLD, bevel: r * 0.03 }));
      g.box([0, m0 - r * 0.02, Z + r * 0.02], [X * 2.2, r * 0.13, r * 0.2], { ...GOLD, bevel: r * 0.03 });
    }
    if (collar) for (const [yy, k] of [[h - r * 0.7, 1.07], [foot, 1.05]]) g.lathe([[r * 1.0, yy - r * 0.12], [r * k * 1.03, yy - r * 0.06], [r * k * 1.03, yy + r * 0.06], [r * 1.0, yy + r * 0.12]], { n, ...GOLD, turn: PI });
  });
}
// a flat band of pointed blind arches, cut in rather than painted: x0..x1, y0..y1 on the plane z
export function arcading(g, x0, x1, y0, y1, z, n, { deep = 0.07, tile = 'stone', back = 'hollow', rib = 0.045 } = {}) {
  const w = (x1 - x0) / n; g.quad([[x0, y0, z - deep], [x1, y0, z - deep], [x1, y1, z - deep], [x0, y1, z - deep]], g.whole(back), { n: [0, 0, 1], c: 1.1 });
  for (let i = 0; i < n; i++) { const cx = x0 + (i + 0.5) * w, half = w / 2 - rib / 2, sp = y1 - rise(half, 0.6) - rib * 0.8, P = times(9, (k) => pointed(half, sp, 0.6, cx)(k / 8)); plate(g, [[cx - w / 2, sp], ...P.map(([x, y]) => [x, y]), [cx + w / 2, sp], [cx + w / 2, y1], [cx - w / 2, y1]].filter((p, k, L) => !k || hypot(p[0] - L[k - 1][0], p[1] - L[k - 1][1]) > 1e-4), z - deep, z, { tile, bevel: 0.006, noBack: true }); }
  for (let i = 0; i <= n; i++) g.box([x0 + i * w, (y0 + y1) / 2, z - deep / 2 + 0.004], [rib, y1 - y0, deep], { tile, bevel: 0.01, skip: '-z' });
}
// where stone has broken off and shows how pale it is inside
export function broken(g, p, r, seed, { faces = 11, cuts = [], tris = 60, tile = 'core' } = {}) { const L = new Lump(seed); L.rock(p, r, faces); for (const [q, n] of cuts) L.cut(q, n); L.cast(g, { cell: (typeof r === 'number' ? r : max(...r)) / 5, tris, tile, look: STONE, sharp: true, T: 1 }); }

const ROSE = { y: 5.06, R: 3.2, hurt: [0.52, 1.18] }; // where the wheel turns, how large it is, and from where to where it was hit
function rose(make) {
  const { y, R, hurt } = ROSE, N = 12, step = TAU / N, C = [0, y], gone = (a) => { const q = ((a % TAU) + TAU) % TAU; return q > hurt[0] && q < hurt[1]; }, pt = (r, a) => [sin(a) * r, y + cos(a) * r], st = { tile: 'stone', T: 1.3 };
  const petal = (a, r0, r1, half, n = 6) => { const L = [], M = []; for (let i = 0; i <= n; i++) { const t = i / n, r = mix(r0, r1, t), w = half * sin(PI * min(1, t * 0.62 + 0.03) ** 1.15) * (1 - t ** 5); L.push([r, -w]); M.push([r, w]); } const f = ([r, w]) => [sin(a) * r + cos(a) * w, y + cos(a) * r - sin(a) * w]; return [...L.map(f), ...M.reverse().map(f)].filter((p, i, A) => !i || hypot(p[0] - A[i - 1][0], p[1] - A[i - 1][1]) > 1e-3); };
  make('stair', 'stairRose', (g) => {
    // the outer wheel: a deep hoop of black stone and a gilt one lying in it, both broken at the upper right
    sweep(g, arc(R, hurt[1], TAU + hurt[0], 48, C), [[-0.17, 0.3], [0.05, 0.4], [0.17, 0.3], [0.17, -0.3], [0.05, -0.4], [-0.17, -0.3]], { ...st, tile: 'stone' });
    sweep(g, arc(R - 0.21, hurt[1] + 0.05, TAU + hurt[0] - 0.05, 44, C), SQUARE(0.055, 0.42), { ...GOLD });
    const mid = 2.12; sweep(g, arc(mid, 0, TAU, 36, C).slice(0, -1), RIB(0.15, 0.42), { ...st, closed: true });
    sweep(g, arc(0.56, 0, TAU, 18, C).slice(0, -1), RIB(0.15, 0.5), { ...st, tile: 'veined', closed: true }); ring(g, hoop(0.42, 0, 16, 'z').map((p) => add(p, [0, y, 0.12])), 0.035, { ...GOLD });
    for (let i = 0; i < N; i++) {
      const a = i * step, b = a + step / 2;
      // spokes: a thin shaft in front, a deeper blade behind
      sweep(g, [[...pt(0.62, b), 0], [...pt(mid - 0.05, b), 0]], RIB(0.085, 0.34), { ...st, cap: false });
      if (!gone(b)) sweep(g, [[...pt(mid + 0.05, b), 0], [...pt(R - 0.12, b), 0]], RIB(0.09, 0.34), { ...st, cap: false }); else sweep(g, [[...pt(mid + 0.05, b), 0], [...pt(mid + 0.36, b + 0.02), 0]], RIB(0.09, 0.3), { ...st });
      const P = petal(a, 0.68, mid - 0.08, 0.41); sweep(g, flat(P), RIB(0.065, 0.24), { tile: i % 3 ? 'stone' : 'veined', T: 1, closed: true });
      // a round light in every outer bay
      if (gone(a)) continue; const c = pt((mid + R) / 2 - 0.02, a), q = 0.37; sweep(g, arc(q, 0, TAU, 12, c).slice(0, -1), RIB(0.06, 0.22), { ...st, closed: true });
      for (let k = 0; k < 3; k++) { const w = a + (k * TAU) / 3; sweep(g, [[c[0] + sin(w) * q, c[1] + cos(w) * q, 0], [c[0] + sin(w) * q * 0.45, c[1] + cos(w) * q * 0.45, 0]], RIB(0.05, 0.14), { ...PB, tile: 'lead' }); }
    }
    for (const [a, r, s] of [[hurt[0], 0.22, 11], [hurt[1], 0.22, 12]]) broken(g, [...pt(R, a + (a === hurt[0] ? -0.015 : 0.015)), 0], [r * 0.8, r * 0.75, 0.36], s, { tris: 44 });
    // spurs round the rim, like the teeth of a halo; the wheel ends in one tall dart
    for (const a of [-1.3, -0.98, -0.66, -0.33, 0.33, 1.3]) { const p = pt(R + 0.14, a); g.at({ p: [...p, 0], r: [0, 0, -a] }, () => needle(g, [0, 0, 0], 0.15, abs(a) > 1.2 ? 0.24 : 0.36, { crockets: 0 })); }
    g.at({ p: [0, y + R + 0.12, 0] }, () => { g.box([0, 0.02, 0], [0.3, 0.12, 0.5], { ...GOLD, bevel: 0.03 }); needle(g, [0, 0.06, 0], 0.16, 0.37, { crockets: 1 }); });
    // two feet, pierced right through, that take hold of it low down; between them there is only air
    both((s) => {
      const J = pt(R + 0.05, s * 2.36), K = pt(R + 0.02, s * 1.92);
      g.box([s * 2.63, 0.12, 0], [1.92, 0.24, 1.45], { tile: 'stone', bevel: 0.03, cuts: 2 }).box([s * 2.62, 0.3, 0], [1.78, 0.13, 1.2], { tile: 'veined', bevel: 0.03 }).box([s * 2.62, 0.39, 0], [1.7, 0.05, 1.08], { ...GOLD, bevel: 0.015 });
      for (const z of [-0.28, 0.28]) {
        sweep(g, curve([[s * 1.94, 0.4, z], [s * 1.98, 1.5, z], [s * 2.1, 2.3, z * 0.8], [J[0], J[1], z * 0.6]], 3), RIB(0.2, 0.2), st);
        sweep(g, curve([[s * 3.34, 0.4, z], [s * 3.38, 1.8, z], [s * 3.36, 3.0, z * 0.8], [K[0], K[1], z * 0.6]], 3), RIB(0.2, 0.2), st);
        // a pointed light between them, and a ring over it
        const cx = s * 2.67; sweep(g, [[cx - 0.5, 0.4, z], ...times(11, (i) => { const [x, yy] = pointed(0.5, 1.35, 0.7, cx)(i / 10); return [x, yy, z]; }), [cx + 0.5, 0.4, z]], RIB(0.1, 0.13), st);
      }
      ring(g, hoop(0.22, 0, 12, 'z').map((p) => add(p, [s * 2.74, 2.42, 0])), 0.05, { n: 6, tile: 'stone' }); g.box([s * 2.72, 2.2, 0], [1.06, 0.09, 0.62], { tile: 'stone', bevel: 0.025 });
      needle(g, [s * 3.4, 2.1, 0], 0.2, 1.5, { crockets: 2 }); g.box([s * 3.38, 2.08, 0], [0.32, 0.1, 0.66], { ...GOLD, bevel: 0.025 });
    });
  }, { origin: 'base', reach: 0.7, deep: 0.5 });
  // all of its glass, by itself, for the light to come through
  make('stair', 'stairRose', (g) => {
    const mid = 2.12; pane(g, times(14, (i) => pt(0.5, (i / 14) * TAU)), 'amber', 0, { belly: 0.05, c: 1.2 });
    for (let i = 0; i < N; i++) {
      const a = i * step, P = petal(a, 0.72, mid - 0.12, 0.38), half = P.length >> 1, tip = P.slice(half - 3, half + 3), root = [...P.slice(0, half - 2), ...P.slice(half + 2)];
      if (i !== 2) pane(g, tip, i % 2 ? 'rose' : 'amber'); if (i !== 7) pane(g, root, i % 2 ? 'ruby' : 'rose');
      // between the petals, by the spokes
      for (const s of [-1, 1]) { if (i === 5 && s > 0) continue; const b = a + (s * step) / 2, E = petal(a, 0.72, mid - 0.12, 0.44).slice(s < 0 ? 0 : half, s < 0 ? half : 2 * half), Q = s < 0 ? E : E.reverse(); const edge = times(5, (k) => pt(mix(1.1, mid - 0.06, k / 4), b)); pane(g, [...Q.slice(2, -1), pt(mid - 0.06, a + s * 0.05), pt(mid - 0.06, a + s * step * 0.3), ...edge.reverse()], (i + (s > 0)) % 3 ? 'ruby' : 'violet', -0.02, { belly: 0 }); }
      if (gone(a)) continue; const c = pt((mid + R) / 2 - 0.02, a);
      for (let k = 0; k < 3; k++) { if (i * 3 + k === 22 || i * 3 + k === 9) continue; const w = a + (k * TAU) / 3; pane(g, [c, ...times(5, (j) => [c[0] + sin(w + (j / 4) * (TAU / 3)) * 0.35, c[1] + cos(w + (j / 4) * (TAU / 3)) * 0.35])], ['ruby', 'rose', 'ruby'][k], 0, { belly: 0.02 }); }
      for (const s of [-1, 1]) if (!gone(a + s * step * 0.5)) pane(g, [pt(mid + 0.08, a + s * step * 0.46), pt(R - 0.24, a + s * step * 0.47), pt(R - 0.24, a + s * step * 0.12), pt((mid + R) / 2 + 0.2, a + s * step * 0.29), pt((mid + R) / 2 - 0.26, a + s * step * 0.27), pt(mid + 0.08, a + s * step * 0.1)], 'ruby', -0.02, { belly: 0, c: 0.95 });
    }
    socket(g, 'light', [0, y, 0.2], { axis: [0, 0, 1], radius: R });
  }, { part: 'panes', deep: 0, origin: 'base' });
}

function pipes(make) {
  make('stair', 'stairPipes', (g) => {
    // a chest of black stone for the wind, cut with pointed blind arches, a brass table on it
    g.box([0, 0.09, 0], [3, 0.18, 1.15], { tile: 'stone', bevel: 0.03, cuts: 3 }).box([0, 0.5, -0.03], [2.8, 0.66, 0.9], { tile: 'stone', bevel: 0.02, skip: '+y+z' });
    arcading(g, -1.4, 1.4, 0.18, 0.83, 0.46, 9, { deep: 0.08 }); g.box([0, 0.87, 0], [2.96, 0.09, 1.08], { ...GOLD, bevel: 0.025 }).box([0, 0.94, -0.02], [2.8, 0.08, 0.94], { tile: 'veined', bevel: 0.02 });
    // Ten flues in two ranks: they climb to the left, drop, and climb again, never evenly
    const T = [[-1.26, 5.5], [-0.92, 6.0], [-0.57, 5.05], [-0.23, 4.35], [0.1, 3.72], [0.42, 3.05], [0.72, 3.35], [1.0, 2.62], [1.26, 2.12]];
    T.forEach(([x, top], i) => { const r = mix(0.165, 0.105, i / 8), z = i % 2 ? -0.19 : 0.17; flue(g, [x, 0.96, z], r, top - 0.96 - (i === 4 ? 0.06 : 0), { foot: 0.42 + 0.1 * (i % 3), yaw: (0.5 - i / 8) * 0.24, n: 10, tile: i % 2 ? 'gilttin' : 'tin', cut: i === 4 ? 0.12 : i === 7 ? -0.09 : 0 }); });
    // little ones along the front, and one place where there is none
    for (const [x, h] of [[-0.75, 1.5], [-0.41, 1.1], [0.26, 0.92], [0.57, 0.74], [0.86, 0.6]]) flue(g, [x, 0.96, 0.4], 0.065, h, { foot: 0.2, n: 8 });
        // the braces step down with them
    const brace = (P, z) => sweep(g, P.map(([x, y]) => [x, y, z]), SQUARE(0.07, 0.035), { ...GOLD, up: [0, 0, 1] });
    for (const z of [0.36, -0.38]) { brace([[-1.44, 3.7], [-0.4, 3.7], [-0.06, 3.0], [0.24, 3.0], [0.56, 2.3], [1.4, 1.8]], z); }
    both((s) => { const x = s * 1.42, h = s < 0 ? 4.1 : 1.92; g.box([x, 0.96 + h / 2, 0], [0.07, h, 0.7], { tile: 'stone', bevel: 0.02 }); needle(g, [x, 0.96 + h, 0], 0.13, s < 0 ? 0.62 : 0.45, { crockets: 1 }); });
    // from the tall side a flying strut comes down behind
    sweep(g, curve([[-1.4, 4.6, -0.34], [-0.7, 4.3, -0.44], [0.3, 3.0, -0.48], [1.38, 2.2, -0.4]], 4), RIB(0.09, 0.12), { tile: 'stone' });
  }, { origin: 'base', reach: 0.6, deep: 0.5 });
}

function lancet(make) {
  make('stair', 'stairLancet', (g) => {
    const st = { tile: 'stone', T: 1.3 }, SP = 2.95;
    both((s) => {
      const e = '';
      g.box([s * 1.8, 0.12, 0], [0.4, 0.24, 1.1], { ...st, bevel: 0.03, skip: e }).box([s * 1.84, 0.3, 0], [0.32, 0.12, 0.86], { ...st, tile: 'veined', bevel: 0.03, skip: e }).box([s * 1.86, 0.385, 0], [0.28, 0.05, 0.74], { ...GOLD, bevel: 0.015, skip: e });
      // a cluster: a flat core on the join, thin shafts round it
      g.box([s * 1.93, 1.7, 0], [0.14, 2.6, 0.44], { ...st, bevel: 0.02, skip: e }); for (const [x, z, r] of [[1.79, 0, 0.075], [1.86, 0.22, 0.055], [1.86, -0.22, 0.055], [1.93, 0.33, 0.042], [1.93, -0.33, 0.042]]) g.at({ p: [s * x, 0, z] }, () => g.lathe([[r * 1.5, 0.4], [r * 1.5, 0.45], [r, 0.52], [r, SP - 0.16], [r * 1.5, SP - 0.08], [r * 1.6, SP]], { n: 6, ...st }));
      g.box([s * 1.86, SP + 0.03, 0], [0.28, 0.07, 0.8], { ...GOLD, bevel: 0.02, skip: e }); g.box([s * 1.87, 1.62, 0], [0.26, 0.05, 0.7], { ...GOLD, bevel: 0.015, skip: e });
    });
    // the great arch, thin; a gilt line in it, and a second behind
    for (const [half, z, w, d] of [[1.8, 0.0, 0.17, 0.5]]) sweep(g, times(25, (i) => { const [x, y] = pointed(half, SP + 0.05, 0.36)(i / 24); return [x, y, z]; }), [[-0.05, 0.31], [0.085, 0.2], [0.085, -0.2], [-0.05, -0.31], [-0.085, -0.2], [-0.085, 0.2]], { ...st, T: 1.3 });
    sweep(g, times(25, (i) => { const [x, y] = pointed(1.68, SP + 0.05, 0.36)(i / 24); return [x, y, 0]; }), SQUARE(0.035, 0.26), GOLD);
    // the middle shaft and the two lights
    g.lathe([[0.17, 0], [0.17, 0.14], [0.11, 0.24], [0.13, 0.3], [0.075, 0.36], [0.068, SP - 0.42], [0.12, SP - 0.3], [0.13, SP - 0.24]], { n: 8, ...st }); for (const y of [0.33, 1.62, SP - 0.36]) g.lathe([[0.08, y - 0.03], [0.115, y], [0.08, y + 0.03]], { n: 8, ...GOLD });
    both((s) => { const cx = s * 0.87; for (const [q, w, d, o] of [[0.81, 0.115, 0.3, st], [0.735, 0.035, 0.16, GOLD]]) sweep(g, times(17, (i) => { const [x, y] = pointed(q, SP - 0.22, 0.62, cx)(i / 16); return [x, y, 0]; }), RIB(w, d), o); });
    // the trefoil over them, open to the sky
    const c = [0, 4.43], q = 0.46; sweep(g, arc(q, 0, TAU, 24, c).slice(0, -1), RIB(0.1, 0.3), { ...st, closed: true });
    for (let k = 0; k < 3; k++) { const a = (k * TAU) / 3; sweep(g, arc(0.19, a - 2.25, a + 2.25, 10, [sin(a) * 0.215, c[1] + cos(a) * 0.215]), RIB(0.055, 0.16), { ...st, tile: 'oldbrass' }); }
    both((s) => sweep(g, curve([[s * 0.38, 4.16, 0], [s * 0.72, 3.93, 0], [s * 1.08, 3.96, 0], [s * 1.38, 4.2, 0]], 3), RIB(0.055, 0.16), st));
    // a steep gable drawn in one thin line, and the finial that breaks it
    const top = 5.86; both((s) => { sweep(g, [[s * 1.93, SP + 1.3, 0], [0, top, 0]], RIB(0.1, 0.24), { ...st, cap: false }); g.box([s * 1.94, SP + 0.7, 0], [0.12, 1.28, 0.3], { ...st, bevel: 0.02 }); times(3, (i) => { const t = (i + 0.8) / 4; g.at({ p: [s * 1.93 * (1 - t), mix(SP + 1.3, top, t) + 0.07, 0], r: [0, 0, -s * 0.3], s: 0.1 }, () => g.lathe([[0.3, -0.4], [0.65, 0], [0.2, 0.6], [0.3, 0.9], [0, 1.5]], { n: 5, ...OLD })); }); });
    needle(g, [0, top - 0.06, 0], 0.13, 0.6, { crockets: 2 }); g.box([0, top - 0.06, 0], [0.2, 0.07, 0.32], { ...GOLD, bevel: 0.02 });
  }, { origin: 'base', reach: 0.6, deep: 0.48 });
}

function rail(make) {
  make('stair', 'stairRail', (g) => {
    const e = '', st = { tile: 'stone' };
    g.box([0, 0.045, 0], [2, 0.09, 0.36], { ...st, bevel: 0.02 + e, cuts: 1 }).box([0, 0.115, 0], [2, 0.05, 0.24], { ...st, tile: 'veined', bevel: 0.015, skip: e });
    // blades of stone, and between them rods of brass in threes and twos, like the keys of an organ; their heads come up through the cap
    const n = 10, w = 2 / n; for (let i = 0; i < n; i++) { const x = -1 + (i + 0.5) * w; if (i % 5 === 2 || i % 5 === 4) { plate(g, [[x - 0.042, 0.14], [x + 0.042, 0.14], [x + 0.042, 0.56], [x - 0.042, 0.56]], -0.13, 0.13, { ...st, bevel: 0.022 }); g.box([x, 0.64, 0], [0.11, 0.05, 0.3], { ...OLD, bevel: 0.016 }).box([x, 0.667, 0], [0.07, 0.02, 0.24], { ...st, bevel: 0.006 }); } }
    for (let i = 0; i < n; i++) if (![2, 4].includes(i % 5)) { const x = -1 + (i + 0.5) * w; g.at({ p: [x, 0, 0] }, () => { g.lathe([[0.034, 0.14], [0.034, 0.18], [0.018, 0.21], [0.018, 0.5], [0.032, 0.54], [0.032, 0.57]], { n: 6, ...GOLD }); g.lathe([[0.05, 0.62], [0.052, 0.645], [0.03, 0.67], [0, 0.68]], { n: 6, ...GOLD }); }); }
    g.box([0, 0.585, 0], [2, 0.05, 0.3], { ...st, bevel: 0.014, skip: e }).box([0, 0.618, 0], [2, 0.02, 0.2], { ...st, bevel: 0.006, skip: e });
    both((s) => g.box([s * 0.985, 0.345, 0], [0.03, 0.44, 0.2], { ...st, bevel: 0.01 }));
  }, { origin: 'base', reach: 0.3, deep: 0.5 });
}

function apron(make) {
  make('stair', 'stairApron', (g) => {
    const st = { tile: 'stone' }, n = 8, w = 2 / n;
    g.box([0, -0.035, 0.13], [2, 0.07, 0.26], { ...st, cuts: 1, bevel: 0.018, skip: '-z+x-x' }).box([0, -0.085, 0.11], [2, 0.03, 0.2], { ...OLD, bevel: 0.01, skip: '-z+x-x' });
    for (let i = 0; i < n; i++) {
      const x = -1 + (i + 0.5) * w;
      if (i % 2) { // a panel of lozenges, set back between them
        g.quad([[x - w / 2, -0.33, 0.19], [x + w / 2, -0.33, 0.19], [x + w / 2, -0.09, 0.16], [x - w / 2, -0.09, 0.16]], [[0, 0.92], [0.4, 0.92], [0.4, 0], [0, 0]].map(([u, v]) => g.uv('lozenge', u + (i % 4) * 0.2, v)), { n: [0, 0, 1], c: 1.27 });
        g.box([x, -0.345, 0.12], [w, 0.035, 0.24], { ...GOLD, bevel: 0.01, skip: '-z' }); plate(g, [[x - w / 2, -0.36], [x + w / 2, -0.36], [x + w / 2, -0.38], [x, -0.43], [x - w / 2, -0.38]], 0, 0.21, { ...st, bevel: 0.012 });
      } else { // three long flutes, round as pipes, that run out in points below the panels
        times(3, (k) => { const X = x + (k - 1) * 0.083, l = [0.43, 0.5, 0.46][(k + i) % 3], q = 0.046; g.at({ p: [X, 0, 0.29] }, () => g.lathe([[0, -l], [0.012, -l + 0.02], [q, -l + 0.12], [q, -0.05], [q * 0.6, -0.012], [0, -0.004]], { n: 7, tile: 'stone', T: 0.9, c: 1.12 })); g.box([X, -l + 0.135, 0.29], [q * 2.25, 0.018, q * 2.25], { ...GOLD, bevel: 0.006 }); });
        g.box([x, -0.21, 0.135], [w, 0.28, 0.27], { ...st, bevel: 0.01, skip: '-z' });
      }
    }
    // where something heavy went over the edge
    broken(g, [-0.62, -0.045, 0.24], [0.1, 0.05, 0.05], 21, { cuts: [[[0, 0, 0], [0, 1, 0]], [[0, 0, 0.275], [0, 0, 1]]], tris: 34 }); broken(g, [0.13, -0.05, 0.24], [0.14, 0.055, 0.06], 25, { cuts: [[[0, 0, 0], [0, 1, 0]], [[0, 0, 0.275], [0, 0, 1]]], tris: 40 }); broken(g, [0.6, -0.1, 0.34], [0.05, 0.06, 0.04], 26, { tris: 24 });
  }, { origin: 'edge', ground: false, reach: 0.3, deep: 0.45 });
}

// A pipe that has been trodden on: along a line, round at one end and nearly flat at the other. Both ends are open
export function crushed(g, P, r, flatten, { tile = 'tin', n = 12, torn = 0.06, bell = 1, seed = 1 } = {}) {
  const m = P.length, D = P.map((_, i) => unit(add(P[min(m - 1, i + 1)], P[max(0, i - 1)], -1))), at = (i, j, k = 1) => { const t = i / (m - 1), a = (j / n) * TAU, f = flatten(t), q = r * k * (t > 0.9 ? mix(1, bell, (t - 0.9) * 10) : 1), X = unit(cross([0, 1, 0], D[i])), Y = cross(D[i], X), jag = i === 0 ? torn * sin(j * 2.6 + seed) * (j % 2 ? 1 : -0.6) : 0, w = q * (1 + 0.45 * (1 - f)), h = q * f * (1 - 0.35 * (1 - f) * max(0, sin(a)) ** 2); return add(add(add(P[i], X, cos(a) * w), Y, sin(a) * h), D[i], jag); };
  skin(g, m, n + 1, (i, j) => at(i, j % n), { tile, T: 1.1, out: (p, i) => add(p, P[min(m - 1, i)], -1) });
  for (const [e, s] of [[0, 1], [m - 1, -1]]) { const deep = (j) => add(at(e, j % n, 0.72), D[e], s * r * 1.5); skin(g, 2, n + 1, (i, j) => (i ? deep(j) : at(e, j % n, 0.9)), { tile: 'hollow', T: 1, out: (p) => add(P[e], p, -1), c: (i) => (i ? 0.45 : 1.2) }); const o = g.v(add(P[e], D[e], s * r * 1.5), D[e].map((v) => -v * s), g.uv('hollow', 0.5, 0.5), { c: 0.4 }), id = times(n, (j) => g.v(deep(j), D[e].map((v) => -v * s), g.uv('hollow', 0.5, 0.5), { c: 0.4 })); id.forEach((v, j) => g.tri(o, v, id[(j + 1) % n])); skin(g, 2, n + 1, (i, j) => at(e, j % n, i ? 0.9 : 1), { ...GOLD, out: () => D[e].map((v) => -v * s), c: 1.1 }); }
}
function wreck(make) {
  make('stair', 'stairWreck', (g) => {
    crushed(g, curve([[-1.0, 0.13, 0.12], [-0.3, 0.13, 0.2], [0.4, 0.13, 0.06], [1.02, 0.15, -0.22]], 3), 0.13, (t) => 1 - 0.62 * Math.exp(-(((t - 0.42) / 0.16) ** 2)), { bell: 1.25, seed: 2 });
    crushed(g, curve([[-0.86, 0.12, -0.24], [-0.3, 0.12, -0.12], [0.3, 0.16, -0.17], [0.86, 0.35, 0.02]], 3), 0.115, (t) => 1 - 0.5 * Math.exp(-(((t - 0.66) / 0.14) ** 2)), { bell: 1.15, seed: 4 });
    crushed(g, curve([[0.72, 0.34, 0.31], [0.24, 0.36, 0.1], [-0.3, 0.36, -0.02], [-0.8, 0.4, -0.29]], 3), 0.105, (t) => 1 - 0.7 * Math.exp(-(((t - 0.5) / 0.13) ** 2)), { bell: 1.3, seed: 7 });
    // a strap that no longer holds them, its buckle open
    sweep(g, curve([[-0.14, 0.02, 0.36], [-0.12, 0.2, 0.37], [-0.08, 0.44, 0.2], [-0.04, 0.5, 0.0], [0.0, 0.42, -0.24], [0.02, 0.2, -0.32], [0.05, 0.02, -0.38]], 3), SQUARE(0.075, 0.016), { ...OLD, up: (i) => { const a = (i / 18) * PI; return [0, sin(a), cos(a)]; } });
    g.box([-0.16, 0.03, 0.365], [0.13, 0.03, 0.06], { ...GOLD, bevel: 0.01 });
    // a torn-off lip lying by them
    plate(g, [[0, 0], [0.24, 0.03], [0.3, 0.12], [0.16, 0.1], [0.05, 0.15]], 0, 0.014, { ...TIN, bevel: 0.003 });
  }, { origin: 'base', reach: 0.35, deep: 0.55 });
}

export const STAIR_A = [rose, pipes, lancet, rail, apron, wreck];
