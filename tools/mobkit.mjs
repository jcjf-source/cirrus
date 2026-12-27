// What the locals of the Thousand Lamps and the Choir Stair have in common, on top of tools/locals.mjs: candles and their flames, runs of wax, open hands,
// iron strips, lanterns, ragged skirts. Everything is in the painting's own pixels; q, y, z as there. What burns goes into S.glow, in colours of its own.
import { Raw } from './raw.mjs';
import { clamp, curve, hypot, line, mix, step, sin, cos, PI, max, min, abs, floor } from './locals.mjs';

const unit = (v) => { const l = hypot(...v) || 1; return v.map((e) => e / l); },
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  minus = (a, b) => a.map((v, k) => v - b[k]);
export const fold = (v, l, r) => { const w = r - l, t = ((((v - l) / w) % 2) + 2) % 2; return l + (t > 1 ? 2 - t : t) * w; };
export const two = (a, b, t) => ({ [a]: 1 - t, [b]: t });
export { unit, cross, minus };
// how light the hottest and the coolest part of a flame is
export const HOT = [1, 0.74, 0.34], WARM = [0.95, 0.34, 0.07], PANE = [0.62, 0.27, 0.07];

export function kit(S) {
  const { rig, K, part, raw, cloth, lathe, bar, form, along } = S, main = [], glow = [], add = (o) => main.push(part(o)), B = rig.BONES;
  const same = (view, f, more) => ({ f, view, s: f, sv: view, b: f, bv: view, ...more });
  // a swatch of n pixels, laid on from whichever side it is looked at
  const stuff = (key, n = 100, k = 1) => (x, y, z, nn) => same(key, (abs(nn[1]) > 0.7 ? [x, z] : abs(nn[0]) > 0.7 ? [z, y] : [x, y]).map((v) => fold(v * k, -n / 2 + 3, n / 2 - 3)));
  const own = (bone) => (typeof bone === 'string' ? [[B[bone], 1]] : Object.entries(bone).filter(([, w]) => w > 0.004).map(([k, w]) => [B[k], w]));
  // triangles in colours of their own, that nothing falls on
  // whatever burns. both: a sheet, to be seen from either side; anything else faces away from the middle of itself
  const lit = (make, name = 'lit', both = false) => {
    const m = new Raw(false), T = [], { p, i } = m.mesh;
    make((q, c, bone) => m.v(S.at(...q), [0, 1, 0], c, own(bone)), (a, b, c) => T.push([a, b, c]));
    const P = (a) => p.slice(a * 3, a * 3 + 3), mid = [0, 1, 2].map((k) => p.reduce((s, v, n) => (n % 3 === k ? s + v : s), 0) / (p.length / 3));
    for (const [a, b, c] of T) {
      const A = P(a), n = cross(minus(P(b), A), minus(P(c), A)), out = A.reduce((s, v, k) => s + ((v + P(b)[k] + P(c)[k]) / 3 - mid[k]) * n[k], 0) >= 0;
      if (both || out) i.push(a, b, c);
      if (both || !out) i.push(a, c, b);
    }
    glow.push({ raw: m.mesh, name });
  };
  const flame = ([x, y, z], h, bone, r = h * 0.21) => lit((v, t) => {
    const rows = [[0, 0.35, WARM], [0.2, 1, HOT], [0.5, 0.72, HOT], [1, 0.02, WARM]], n = 5, g = rows.map(([u, w, c]) => Array.from({ length: n }, (_, j) => { const a = (j / n) * 2 * PI; return v([x + r * w * cos(a), y - u * h, z + r * w * sin(a)], c, bone); }));
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n; t(g[i][j], g[i + 1][j], g[i + 1][k]); t(g[i][j], g[i + 1][k], g[i][k]); }
  }, 'flame');
  // from the place its foot stands on. drips: how many runs of wax go down from there, and how long they are
  const candle = ({ at, h = 40, r = 11, bone, wax = 'wax', drips = 3, run = 26, seed = 1, away, light = true }) => {
    const [x, y, z] = at, rnd = (i) => { const q = sin(seed * 91.3 + i * 47.9) * 43758.5; return q - floor(q); }, art = (px, py, pz, n) => same(wax, [fold((px - x) * 1.2 + pz - z, -26, 26), fold(py - y, -26, 26)]);
    main.push(lathe({ name: 'candle', o: [x, y + 4, z], dir: [0, -1, 0], n: 7, bone, art, profile: [[-4, r * 1.75], [2, r * 1.4], [8, r * 1.08], [h * 0.6, r * 0.98], [h - 1, r * 1.06], [h + 3, r * 0.8], [h - 1, 0]] }));
    for (let i = 0; i < drips; i++) {
      const a = away ? Math.atan2(away[2], away[0]) + (rnd(i) - 0.5) * 2.2 : (i / drips + rnd(i) * 0.3) * 2 * PI, l = run * (0.6 + 0.8 * rnd(i + 9)), c = cos(a), s = sin(a), o = r * 1.7;
      main.push(bar({ name: 'run', pts: [[x + c * o * 0.6, y - 3, z + s * o * 0.6], [x + c * o * 1.1, y + l * 0.4, z + s * o * 1.1], [x + c * o * 1.25, y + l, z + s * o * 1.25]], r: [r * 0.5, r * 0.34, r * 0.42], n: 4, bone, art }));
    }
    if (light) { main.push(bar({ pts: [[x, y - h + 4, z], [x, y - h - 7, z]], r: 1.4, n: 3, bone, art: () => same(wax, [0, 0]) })); flame([x, y - h - 3, z], 30 * (0.85 + 0.3 * rnd(5)), bone); }
  };
  // a flat strip of iron through places, w wide and h thick. out(p): which way it faces
  const strip = ({ pts, w = 22, h = 6, out, bone, art, name = 'strip', close = false }) => {
    const m = new Raw(false), L = pts.length, W = (p, i) => own(typeof bone === 'function' ? bone(p, i / (L - 1)) : bone), uv = [], len = [0];
    for (let i = 1; i < L; i++) len.push(len[i - 1] + hypot(...minus(pts[i], pts[i - 1])));
    const rings = pts.map((p, i) => {
      const t = unit(minus(pts[close ? (i + 1) % L : min(L - 1, i + 1)], pts[close ? (i + L - 1) % L : max(0, i - 1)])), o0 = out(p, i), d = o0[0] * t[0] + o0[1] * t[1] + o0[2] * t[2], o = unit(o0.map((v, k) => v - t[k] * d)), s = cross(t, o), at = (a, b) => p.map((v, k) => v + (s[k] * a * w) / 2 + o[k] * b * h), b = W(p, i);
      return [[at(-1, 1), at(1, 1), o], [at(1, 1), at(1, 0), s], [at(-1, 0), at(-1, 1), s.map((v) => -v)]].map(([a, c, n]) => [a, c].map((q, k) => { uv.push([len[i], k]); return m.v(S.at(...q), [n[0], -n[1], n[2]], 0x808080, b); }));
    });
    for (let i = 0; i < L - (close ? 0 : 1); i++) for (let f = 0; f < 3; f++) { const a = rings[i][f], b = rings[(i + 1) % L][f]; m.t(a[0], a[1], b[1]); m.t(a[0], b[1], b[0]); }
    // which way round its triangles run depends on how the axes are written: they all face the way their normals do
    facing(m.mesh);
    main.push(raw(m.mesh, { name, art: typeof art === 'string' ? (x, y, z, n, as, i) => same(art, [fold(uv[i][0], -40, 40), (uv[i][1] - 0.5) * w * 0.7]) : art }));
  };
  const facing = ({ p, n, i }) => {
    for (let k = 0; k < i.length; k += 3) {
      const [a, b, c] = [i[k], i[k + 1], i[k + 2]].map((v) => p.slice(v * 3, v * 3 + 3)), N = cross(minus(b, a), minus(c, a)), v = i[k] * 3;
      if (N[0] * n[v] + N[1] * n[v + 1] + N[2] * n[v + 2] < 0) [i[k + 1], i[k + 2]] = [i[k + 2], i[k + 1]];
    }
  };
  // a plate cut to an outline ([across, down] ...), seen from its middle outwards: at(x, y) => a place on its face. thick: how far behind that its back is
  const plate = ({ outline, mid: [mx, my] = [0, 0], rings = 4, fine = 1, at, thick = 12, back, bone, art, rear = 'iron', edge, name = 'plate' }) => {
    const m = new Raw(false), O = outline.flatMap((p, i) => { const q = outline[(i + 1) % outline.length]; return Array.from({ length: fine }, (_, k) => [mix(p[0], q[0], k / fine), mix(p[1], q[1], k / fine)]); }), N = O.length, W = own(bone), E = 0.6, wise = O.reduce((a, p, i) => { const q = O[(i + 1) % N]; return a + (p[0] - mx) * (q[1] - my) - (q[0] - mx) * (p[1] - my); }, 0) > 0 ? 1 : -1,
      nor = (x, y) => unit(cross(minus(at(x + E, y), at(x - E, y)), minus(at(x, y + E), at(x, y - E)))), kind = [];
    const sheet = (s) => {
      const c = s > 0 ? at(mx, my) : null, put = (x, y) => { const n = nor(x, y), p = at(x, y); kind.push([s, x, y]); return m.v(S.at(...(s > 0 ? p : back ? back(x, y) : p.map((v, k) => v - n[k] * thick))), [n[0] * s, -n[1] * s, n[2] * s], 0x808080, W); }, o = put(mx, my), g = Array.from({ length: s > 0 ? rings : 2 }, (_, r, R = s > 0 ? rings : 2) => O.map(([x, y]) => put(mix(mx, x, (r + 1) / R), mix(my, y, (r + 1) / R))));
      for (let j = 0; j < N; j++) { const k = (j + 1) % N; m.t(o, g[0][j], g[0][k]); for (let r = 1; r < g.length; r++) { m.t(g[r - 1][j], g[r][j], g[r][k]); m.t(g[r - 1][j], g[r][k], g[r - 1][k]); } }
    };
    sheet(1); sheet(-1);
    const rim = O.map(([x, y], i) => { const a = O[(i + N - 1) % N], b = O[(i + 1) % N], n = nor(x, y), t = minus(at(b[0], b[1]), at(a[0], a[1])), e = unit(cross(n, t)).map((v) => v * -wise), p = at(x, y); return [p, back ? back(x, y) : p.map((v, k) => v - n[k] * thick)].map((q) => { kind.push([0, x, y]); return m.v(S.at(...q), [e[0], -e[1], e[2]], 0x808080, W); }); });
    for (let j = 0; j < N; j++) { const k = (j + 1) % N; m.t(rim[j][0], rim[k][0], rim[k][1]); m.t(rim[j][0], rim[k][1], rim[j][1]); }
    facing(m.mesh);
    const R = typeof rear === 'function' ? rear : stuff(rear, 60);
    main.push(raw(m.mesh, { name, art: (x, y, z, n, as, i) => { const [s, a, b] = kind[i]; return s > 0 ? art(a, b) : s < 0 ? R(a, b, 0, [0, 0, 1]) : edge ? edge(x, y, z, n, as) : art(mix(mx, a, 0.97), mix(my, b, 0.97)); } }));
  };
  // a box, as plain as can be: what is carved on it is painted. art: as for any part; top: what lies on what the painter did not see
  const slab = ({ box: [a, b, c, d, e, f], bone, art, top = 'wood', name = 'slab' }) => {
    const m = new Raw(false), W = own(bone), cap = stuff(top, 80);
    for (const [ax, at, u, v] of [[0, a, 1, 2], [0, b, 1, 2], [1, c, 0, 2], [1, d, 0, 2], [2, e, 0, 1], [2, f, 0, 1]]) {
      const lo = [a, c, e], hi = [b, d, f], out = at === hi[ax] ? 1 : -1, n = [0, 0, 0], long = Math.ceil((hi[u] - lo[u]) / (ax === 1 ? 70 : 1e4)), g = [];
      n[ax] = ax === 1 ? -out : out;
      for (let i = 0; i <= long; i++) g.push([0, 1].map((k) => { const p = [0, 0, 0]; p[ax] = at; p[u] = mix(lo[u], hi[u], i / long); p[v] = k ? hi[v] : lo[v]; return m.v(S.at(...p), n, 0x808080, W); }));
      for (let i = 0; i < long; i++) { m.t(g[i][0], g[i + 1][0], g[i + 1][1]); m.t(g[i][0], g[i + 1][1], g[i][1]); }
    }
    facing(m.mesh);
    main.push(raw(m.mesh, { name, art: (x, y, z, n, as) => (abs(n[1]) > 0.7 ? cap(x, y, z, n) : art ? art(x, y, z, n, as) : as) }));
  };
  // a hand, half open: palm from [q, y, z] to [q, y, z], w across the picture of the side and t through it. fingers: lists of places. his: whether only that side
  const hand = ({ s, palm: [A, E], w, t = 13, fingers, r = 8, bone, art, cell = 3.6, tris = 520, claw = 0 }) => {
    const all = [A, E, ...fingers.flat()], lo = (k) => min(...all.map((p) => p[k])), hi = (k) => max(...all.map((p) => p[k])), e = r + 8,
      seg = (P, R) => form((q, y, z) => { let d = 1e9; for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], v = minus(b, a), u = clamp(((q - a[0]) * v[0] + (y - a[1]) * v[1] + (z - a[2]) * v[2]) / (v[0] ** 2 + v[1] ** 2 + v[2] ** 2)), k = (i - 1 + u) / (P.length - 1); d = min(d, hypot(q - a[0] - v[0] * u, y - a[1] - v[1] * u, z - a[2] - v[2] * u) - R * (claw ? mix(1, 0.12, step(claw, 1, k)) : 1 - 0.22 * k)); } return d; }, { side: s, k: 0.005 });
    add({ name: 'hand', side: s, box: [lo(0) - e, hi(0) + e, lo(1) - e, hi(1) + e, min(lo(2) - e, A[2] - w), max(hi(2) + e, A[2] + w)], cell, tris, skin: bone ?? 'ha' + (s < 0 ? 'R' : 'L'), art, prims: [
      form((q, y, z) => { const u = clamp((y - A[1]) / (E[1] - A[1])), m = mix(A[0], E[0], u), c = mix(A[2], E[2], u), W = mix(w * 0.72, w, step(0, 0.6, u)); return max((hypot((q - m) / t, (z - c) / W) - 1) * t * 0.9, A[1] - 8 - y, y - E[1] - 6); }, { side: s, k: 0.008 }),
      ...fingers.map((P) => seg(P, r)),
    ] });
  };
  // a hanging lantern with n sides: its ring at `at`, h tall under that and r wide. Its panes burn
  const lantern = ({ at: [x, y, z], h = 90, r = 26, n = 6, bone, art = 'brass', ring = true, pane = PANE }) => {
    const A = stuff(art, 60), top = y + h * 0.3, foot = y + h * 0.92;
    if (ring) main.push(bar({ pts: S.hoop([x, y + h * 0.05, z], [0, 0, 1], h * 0.07, 7), r: h * 0.016, n: 3, close: true, bone, art: A }));
    main.push(lathe({ name: 'roof', o: [x, y + h * 0.1, z], dir: [0, 1, 0], n, bone, art: A, profile: [[0, r * 0.1], [h * 0.04, r * 0.3], [h * 0.1, r * 0.4], [h * 0.17, r * 0.95], [h * 0.2, r * 1.12], [h * 0.22, r * 0.9]] }));
    main.push(lathe({ name: 'foot', o: [x, foot - h * 0.03, z], dir: [0, 1, 0], n, bone, art: A, profile: [[0, r * 0.85], [0, r * 1.08], [h * 0.06, r * 1.15], [h * 0.08, r * 0.7], [h * 0.1, 0]] }));
    const c = (j, R, Y) => { const a = (j / n) * 2 * PI; return [x + R * cos(a), Y, z + R * sin(a)]; };
    for (let j = 0; j < n; j++) main.push(bar({ name: 'post', pts: [c(j, r * 0.92, top - 2), c(j, r, foot)], r: r * 0.09, n: 3, bone, art: A }));
    lit((v, t) => { for (let j = 0; j < n; j++) { const g = [[j, r * 0.84, top, 0.7], [j + 1, r * 0.84, top, 0.7], [j + 0.5, r * 0.8, (top + foot) / 2, 2], [j, r * 0.92, foot, 1], [j + 1, r * 0.92, foot, 1]].map(([a, R, Y, k]) => v(c(a, R, Y), (k > 1.5 ? HOT : pane).map((e) => e * (k > 1.5 ? 0.62 : k * 0.5)), bone)); t(g[0], g[1], g[2]); t(g[1], g[4], g[2]); t(g[4], g[3], g[2]); t(g[3], g[0], g[2]); } }, 'panes');
  };
  // a lamp of blown glass in a brass cage: its ring at `at`, the glass r wide. ribs: how many hoops there are to the cage
  const globe = ({ at: [x, y, z], r = 40, bone, ribs = 3, art = 'brass', tail = true, bright = 1 }) => {
    const A = stuff(art, 60), cy = y + r * 1.62, turned = (o, d, profile) => main.push(lathe({ name: 'cap', o: [x, o, z], dir: [0, d, 0], n: 8, bone, art: A, profile: profile.map(([a, b]) => [a * r, b * r]) }));
    main.push(bar({ pts: S.hoop([x, y, z], [0.5, 0, 1], r * 0.2, 7), r: r * 0.05, n: 3, close: true, bone, art: A }));
    turned(y + r * 0.2, 1, [[0, 0.1], [0.12, 0.2], [0.24, 0.24], [0.36, 0.6], [0.5, 0.64], [0.52, 0.5]]);
    turned(cy + r * 0.82, 1, tail ? [[0, 0.6], [0.1, 0.66], [0.2, 0.6], [0.36, 0.2], [0.52, 0.12], [0.62, 0.17], [0.86, 0]] : [[0, 0.62], [0.12, 0.74], [0.3, 0.72], [0.32, 0]]);
    main.push(bar({ pts: S.hoop([x, cy, z], [0, 1, 0], r * 1.02, 14), r: r * 0.04, n: 3, close: true, bone, art: A }));
    for (let i = 0; i < ribs; i++) { const t = (i / ribs) * PI; main.push(bar({ pts: Array.from({ length: 13 }, (_, k) => { const a = ((k + 0.5) / 13) * 2 * PI; return [x + r * sin(a) * cos(t), cy - r * cos(a), z + r * sin(a) * sin(t)]; }), r: r * 0.036, n: 3, close: true, bone, art: A })); }
    lit((v, t) => {
      const n = 9, rows = [[-0.82, 0.34], [-0.5, 0.42], [-0.06, 0.62], [0.36, 1], [0.66, 0.72], [0.86, 0.4]], g = rows.map(([u, k]) => Array.from({ length: n }, (_, j) => { const a = (j / n) * 2 * PI, e = Math.sqrt(1 - u * u) * r * 0.95; return v([x + e * cos(a), cy + u * r * 0.95, z + e * sin(a)], WARM.map((w, i) => mix([0.5, 0.25, 0.09][i], HOT[i], max(0, k - 0.3) / 0.7) * k * 0.9 * bright), bone); }));
      for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n; t(g[i][j], g[i + 1][j], g[i + 1][k]); t(g[i][j], g[i + 1][k], g[i][k]); }
    }, 'glass');
  };
  // a plain ball of glass with a brass neck: view `glass`, cx, cy and cr of it, from every side
  const phial = ({ at: [x, y, z], r = 24, bone, glass: [view, cx, cy, cr], neck = 0.5, cork }) => {
    main.push(lathe({ name: 'phial', o: [x, y, z], dir: [0, 1, 0], n: 9, bone, profile: [[-1, 0], [-0.86, 0.5], [-0.5, 0.86], [0, 1], [0.5, 0.86], [0.86, 0.5], [1, 0]].map(([a, b]) => [a * r, b * r]), art: (px, py, pz, n) => { const u = abs(n[2]) >= abs(n[0]) ? px - x : pz - z; return same(view, [cx + (u / r) * cr * 0.94, cy + ((py - y) / r) * cr * 0.94], { shine: 0.5 }); } }));
    main.push(lathe({ name: 'neck', o: [x, y - r * 0.9, z], dir: [0, -1, 0], n: 6, bone, art: cork ? (px, py) => same(view, [cx, cy - cr * 0.5]) : stuff('brass', 60), profile: [[0, 0.42], [neck * 0.5, 0.34], [neck * 0.55, 0.42], [neck * 0.8, 0.3], [neck, 0.12], [neck + 0.05, 0]].map(([a, b]) => [a * r, b * r]) }));
  };
  // links between two places
  const links = (a, b, bone, { l = 15, art = 'brass' } = {}) => main.push(S.chain({ pts: [a, b], l, w: 0.6, bone: () => ({ [bone]: 1 }), sides: 3, around: 5, art: stuff(art, 60) }));
  // an open sheet all the way round him: R(a, y) => how far out at that angle (0 before him, his left at 90 degrees) and height, from y0 to y1(a). views: { front, side, back } with holes in them
  const skirt = ({ y0, y1, R, zc, nu = 9, nv = 40, bone, views: [f, s, b], fold: w = 5, waves = 11, art, name = 'skirt', from = 0, to = 2 * PI, out = 1 }) => {
    const sheet = (from, to, nv, art) => main.push(cloth({ name, nu, nv: Math.max(3, Math.round(nv)), out, P: (u, v) => { const a = from + (to - from) * v, y = mix(y0, typeof y1 === 'function' ? y1(a) : y1, u), r = R(a, y) + w * sin(a * waves + 0.8 * sin(3 * a) + u) * step(0.05, 0.6, u); return [r * sin(a), y, zc + r * cos(a)]; },
      bone: (u, v) => bone(u, from + (to - from) * v), art }));
    if (art) return sheet(from, to, nv, art);
    // a sheet to each view, side by side: were two laid over one another, what is torn in the one would be mended with the other
    const c = 0.95;
    for (const [m, half, v, of] of [[0, c, f, 'f'], [PI / 2, PI / 2 - c, s, 's'], [PI, c, b, 'b'], [(3 * PI) / 2, PI / 2 - c, s, 's']]) sheet(m - half, m + half, (nv * half) / PI, (x, y, z, n, as) => same(v, as[of]));
  };
  // how a skirt goes with the hips, the legs and what swings before and behind them
  const sway = (at = 0.2) => (u, a) => { const h = step(0, at, u), c = cos(a), s = sin(a), f = step(0.55, 0.95, c), b = step(0.4, 0.9, -c), l = (1 - f - b) * step(-0.25, 0.25, s), r = (1 - f - b) * (1 - step(-0.25, 0.25, s)); return { hips: 1 - h, front: h * f, back: h * b, skL: h * l, skR: h * r }; };
  // out from (0, zc) to where a shape ends
  const reach = (d, a, y, zc) => { let lo = 0, hi = 420; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; d(abs(sin(a) * m), y, zc + cos(a) * m) < 0 ? (lo = m) : (hi = m); } return lo; };
  return { main, glow, add, same, stuff, lit, flame, candle, strip, plate, slab, hand, lantern, globe, phial, links, skirt, sway, reach, facing };
}
