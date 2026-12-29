// The Unlit Nave: a church whose roof has come down. A bronze screen fills its left wall, and the only light behind it is the one that was kept.
// Two rows of candles lead over the broken floor to a tower of wax. Everything is measured from the painting (stages/08).
import { H, SIDES } from '../hall_mason.js';
import { T, TAU, box, cyl, rng } from '../gfx.js';
import { paint, stone } from '../terrace_parts.js';
import { Kit } from '../props.js';
import { lit, paving } from '../hall_floor.js';
import { propMat } from '../realmprops.js';

const { sin, cos, abs, atan2, hypot, PI, max, min, round } = Math;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), far = (a, b) => hypot(b[0] - a[0], b[1] - a[1]), facing = (a, b) => atan2(-(b[1] - a[1]), b[0] - a[0]);
const LOW = -0.9, SIDE = 0.9, HALF = 0.76, TOP = 2.4; // the porch, the chapel at the left, the landing before the tower and the terrace at its foot

// the sides of a convex floor from its corners, clockwise from above
const room = (o, name, V, more) => { const x = V.reduce((s, p) => s + p[0], 0) / V.length, z = V.reduce((s, p) => s + p[1], 0) / V.length; return o.poly(name, x, z, V.map(([u, v], i) => { const [p, q] = V[(i + 1) % V.length], l = hypot(p - u, q - v), n = [(q - v) / l, -(p - u) / l]; return [(atan2(n[0], n[1]) * 180) / PI, n[0] * (u - x) + n[1] * (v - z)]; }), more); };
export function plan(o) {
  // a way whose floor rises where the painted steps are: [metres along it, height] from one end to the other
  const way = (a, b, w, from, to, list) => { o.path(a, b, w, { from: { x: from[0], z: from[1] }, to: { x: to[0], z: to[1] } }); const q = o.B.at(-1); Object.defineProperty(q, 'parts', { enumerable: true, configurable: true, set() {}, get() { const L = [[q.s0, list[0][1]], ...list, [q.s1, list.at(-1)[1]]].map(([t, y]) => [min(q.s1, max(q.s0, t)), y]); return L.slice(1).map(([t, y], i) => [L[i][0], t, L[i][1], y]).filter(([p, r]) => r - p > 0.02); } }); };
  const porch = room(o, 'The sunken porch', [[-7, 16.6], [4.6, 18.8], [4.6, 29.6], [-7, 29.6]]);
  const nave = room(o, 'The unlit nave', [[-13.4, -15.2], [12.5, -15.2], [12.5, 13.5], [8.6, 17.18], [-9.2, 13.8], [-13.4, 8.3]], { boss: true, enter: [0.4, 7.4] });
  const saint = room(o, 'The veiled saint', [[-23.6, 9.4], [-14.2, 9.4], [-10.9, 12.9], [-10.9, 20.6], [-23.6, 20.6]]);
  const light = o.rect('The kept light', -21.8, -6.75, 12.4, 24.5);
  const foot = o.rect("The tower's foot", 3, -36, 28, 18, 2);
  const cold = o.rect('The aisle of the unlit', 20.7, -1, 13, 26);
  o.P[porch].y = LOW; o.P[saint].y = SIDE; o.P[foot].y = TOP;
  way(porch, nave, 2.6, [-2.4, 22], [-1.7, 10], [[4.2, LOW], [6.4, 0]]);
  way(porch, saint, 1.6, [-5, 16.55 + 1.75], [-15, 16.55], [[3, LOW], [5.2, SIDE]]);
  way(nave, light, 1.75, [-10, -3.4], [-20, -3.4], [[2, 0], [3, 0]]);
  way(saint, light, 1.7, [-19, 12], [-19, 0], [[3, SIDE], [5, 0]]);
  way(nave, foot, 3.1, [1.9, -13], [4.1, -30.5], [[2.6, 0], [4.3, HALF], [10.4, HALF], [13.7, TOP]]);
  way(nave, cold, 1.6, [8, 10.8], [18, 10.8], [[2, 0], [3, 0]]);
  o.start = nave;
  o.view = { room: nave, pitch: 0.35, radius: 22, shot: { yh: 731, f: 1285, h: 5.6, at: [1493, 1007], yaw: -20 } };
}

export function build(c) {
  const { P, R, at, put, solid, w } = c, [porch, nave, saint, light, foot, cold] = P, S = mason(c), { block } = S, candle = candles(c);
  const px = (u, v, y = 0) => at.floor(u, v, y);
  const extra = [], glow = (x, y, z, s) => extra.push([x, y, z, s]); let near = (F) => F; Object.defineProperty(w, 'near', { configurable: true, get: () => (F) => [...near(F), ...extra], set: (f) => { near = f; } });
  const quiet = (kind) => { c.w.g.addEventListener('childadded', ({ child }) => { if (kind.test(child.name)) child.traverse((o) => { o.castShadow = false; }); }); }; quiet(/^hallUnlit(Vault|Choir|Ruin)/); dim(c, { hallRailFine: 0.62, hallPostFine: 0.62, hallSoulSaint: 0.8 }); lantern(c, { hallUnlitChoir: [0xcaa980, 0.3], hallUnlitScreen: [0xe0c8a4, 0.7], hallUnlitPorch: [0xe0c8a4, 0.7], hallCandleSpire: [0xffa860, 0.32] }); own(c);

  /* ---------- the floors ---------- */
  const place = w.night.place; w.night.place = function (kind, ...a) { return kind === 'hallSteps' ? undefined : place.call(this, kind, ...a); };
  c.ground(() => {}); w.night.place = place; c.base = 0;
  // the floor goes on under the walls
  c.deckTop(-0.012, -15.2, -15.3, 15, 8); c.deck(-0.012, [-14, 8], [15, 8], [15, 14], [9, 17.4], [-9.3, 13.95]); c.deckTop(-0.014, -16, -30, 17, -15.2); c.deckTop(-0.016, -28.8, -21.6, -13.4, 9.6);
  c.deckTop(LOW - 0.012, -13, 13, 15, 31); c.deck(SIDE - 0.012, [-24.5, 7], [-14.6, 7], [-13.6, 12.5], [-10.3, 13.5], [-10.2, 21.5], [-24.5, 21.5]);
  const steps = ([x, z], [dx, dz], W, y0, y1, n, run, tone = 1.5) => { const l = hypot(dx, dz), d = [dx / l, dz / l], yaw = atan2(d[0], d[1]), h = (y1 - y0) / n, t = run / n, m = max(1, round(W / 2.2)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const u = ((j + 0.5) / m - 0.5) * W, s = (i + 0.5) * t + 0.08, g = tone * R(0.9, 1.08); block(x + d[0] * s + d[1] * u, y0 + (h * (i + 1)) / 2 - 0.02, z + d[1] * s - d[0] * u, W / m - 0.045, h * (i + 1) - 0.04, t + 0.06, g, yaw, 0.42); block(x + d[0] * s + d[1] * u, y0 + h * (i + 1) - 0.035, z + d[1] * s - d[0] * u, W / m - 0.03, 0.07, t + 0.16, g * 1.1 * R(0.88, 1.1), yaw, 0.8); } const M = (run / 2) + 0.2; block(x + d[0] * M, y0 + (y1 - y0) / 2 - 0.2, z + d[1] * M, W - 0.1, (y1 - y0) * 0.6, 0.3, 0.2, yaw); };
  steps([-7.95, 16.1], [-1, 0], 4.3, LOW, SIDE, 8, 2.3); steps([-2.35, 17.45], [0.19, -0.98], 6.7, LOW, 0, 5, 2.2);
  const D = [0.148, -0.989]; steps([2.0, -15.4], D, 11.2, 0, HALF, 4, 1.7); steps([3.3, -23.4], D, 7.6, HALF, TOP, 9, 3.3); steps([4.3, -30], D, 5, TOP, 2.9, 3, 1);
  c.deck(HALF - 0.01, [-6.4, -17.6], [10.6, -15.4], [10.6, -27.6], [-6.4, -27.6]); c.deck(TOP - 0.012, [-13, -26.8], [18, -24.6], [18, -48], [-13, -48]);

  /* ---------- the left wall ---------- */
  const W0 = -14, shut = (kind, x, z, yaw, k, y, wide) => put(kind, x, z, yaw, k, y, wide);
  shut('hallUnlitBay', -15.1, 13.95, H, 1, 0.55, 1.27); put('hallUnlitPier', -14.5, 10.6, H, 0.97); put('hallUnlitPier', -14.5, 17.6, H, 1);
  put('hallUnlitScreen', W0, 6.45, H, 0.98); put('hallUnlitPorch', W0, -3.8, H, 1); { const a = [W0, -10.1], b = [-12.9, -18.4], m = mix(a, b, 0.5); put('hallUnlitScreen', m[0], m[1], facing(b, a), 1, 0, far(a, b) / 6.6); }
  put('hallUnlitPier', -13, -19.2, H, 1.05); for (const [u0, u1, Z0, Z1] of [[1240, 1345, 48.5, 56], [1345, 1420, 56, 66]]) { const a = at.away(u0, Z0), b = at.away(u1, Z1), m = mix(a, b, 0.5); put('hallUnlitBay', m[0], m[1], facing(b, a), 1, 0, far(a, b) / 5.2); put('hallUnlitPier', b[0], b[1], H, 1); }
  /* ---------- the right wall ---------- */
  const E0 = 13; put('hallUnlitBay', E0 + 0.6, 10.3, -H, 1.07, 0, 1.4); put('hallUnlitPier', E0, 4.3, -H, 1.03);
  for (const z of [-1, -4.6, -7.8, -12.4, 14.6]) put('hallUnlitPier', E0, z, -H, 1); for (const [a, b] of [[4.3, -1], [-1, -4.6], [-4.6, -7.8], [-7.8, -12.4]]) put('hallUnlitBay', E0 + 0.4, (a + b) / 2, -H, 1, 0, (a - b) / 5);
  // three shafts under the near arch
  const shaft = (x, z, r, y0, y1, tone = 1.5) => { const h = y1 - y0, k = max(1, round((h - 2) / 1.6)), L = (h - 1.75) / k; S.turned([[r * 1.7, 0], [r * 1.7, 0.45], [r * 1.35, 0.55], [r * 1.45, 0.7], [r * 1.1, 0.85], [r, 0.9]], x, y0, z, tone, 14); for (let i = 0; i < k; i++) S.turned([[r * 0.95, 0], [r, 0.03], [r, L - 0.03], [r * 0.95, L]], x, y0 + 0.9 + i * L, z, tone * R(0.92, 1.05), 14); S.turned([[r * 1.15, 0], [r * 1.15, 0.1], [r, 0.13], [r * 1.05, 0.2], [r * 1.35, 0.45], [r * 1.25, 0.5], [r * 1.75, 0.76], [r * 1.75, 0.85]], x, y1 - 0.85, z, tone * 0.95, 10); };
  for (const [x, z, r] of [[12.35, 6.75, 0.34], [12.05, 7.65, 0.38], [12.3, 8.6, 0.34]]) shaft(x, z, r, 0, 5.75); block(12.6, 5.9, 7.7, 1.7, 0.3, 2.9, 1.5); block(12.6, 6.12, 7.7, 1.9, 0.14, 3.1, 1.6); block(12.6, 0.3, 7.7, 1.9, 0.6, 3.1, 1.4); for (const z of [6.9, 8.4]) solid(12.4, z, 0.9);
  // a rib or the moulding of an arch, along the pointed line from one springing to the other
  const ogee = (a, b, y0, rise, r, tone = 0.8) => { const n = 9, P = []; for (let i = 0; i <= 2 * n; i++) { const t = i / (2 * n), e = 1 - abs(2 * t - 1), q = mix(a, b, t); P.push([q[0], y0 + rise * (1 - (1 - e) ** 2.1) ** 0.62, q[1]]); } for (let i = 1; i < P.length; i++) { const [p, q] = [P[i - 1], P[i]], L = hypot(q[0] - p[0], q[2] - p[2]), l = hypot(L, q[1] - p[1]); S.slope((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, r, r, l + r * 0.35, atan2(q[1] - p[1], L), tone * R(0.9, 1.08), atan2(q[0] - p[0], q[2] - p[2])); } };
  for (const n of ['Vault', 'Choir', 'Ruin']) put('hallUnlit' + n, 0, 0);
  /* ---------- the columns before the tower, and the terrace ---------- */
  put('hallUnlitColumn', -2.8, -19.5, 0, 1, HALF); put('hallUnlitColumn', 8, -19, 0, 1, HALF); for (const [u, Z] of [[1605, 58], [1905, 53]]) { const [x, z] = at.away(u, Z); put('hallUnlitColumn', x, z, 0, 0.95, 1.6); }
  { const [x, z] = at.away(1748, 80), y = at.height(x, z, 800), k = (at.height(x, z, 372) - y) / 28.5; put('hallCandleSpire', x, z, 0.35, k, y); }

  /* ---------- balustrades ---------- */
  const post = ([x, z], y = 0, k = 1.03, yaw = 0) => { put('hallPostFine', x, z, yaw, k, y); solid(x, z, 0.5); };
  const rails = (a, b, y, K = 1.18, back = 0) => { const L = far(a, b), n = max(1, round(L / 2 / K)); for (let i = 0; i < n; i++) { const [x, z] = mix(a, b, (i + 0.5) / n); put('hallRailFine', x, z, facing(a, b) + back, K, y, L / n / 2); solid(x, z, 0.5); } };
  const fence = (a, b, y, cut = 0.42) => { const l = far(a, b); rails(mix(a, b, cut / l), mix(b, a, cut / l), y); };
  const slant = (a, ya, b, yb) => { const l = far(a, b), p = mix(a, b, 0.42 / l), q = mix(b, a, 0.42 / l), L = far(p, q), yaw = atan2(q[0] - p[0], q[1] - p[1]), an = atan2(yb - ya, L), m = mix(p, q, 0.5), y = (ya + yb) / 2; S.slope(m[0], y + 0.12, m[1], 0.5, 0.26, L / cos(an), an, 0.9, yaw); S.slope(m[0], y + 1.12, m[1], 0.46, 0.2, L / cos(an), an, 1.15, yaw); S.slope(m[0], y + 0.99, m[1], 0.34, 0.1, L / cos(an), an, 0.8, yaw); const n = round(L / 0.38); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, [x, z] = mix(p, q, t); S.turned([[0.14, 0], [0.14, 0.07], [0.08, 0.1], [0.12, 0.2], [0.15, 0.32], [0.12, 0.45], [0.065, 0.58], [0.06, 0.66], [0.1, 0.7], [0.1, 0.76]], x, ya + (yb - ya) * t + 0.2, z, 0.85); solid(x, z, 0.4); } };
  const A = [-10.3, 13.45], B = [-7.35, 14.3], C = [-5.05, 14.55], E = [-10.15, 18.15], F = [-8.0, 17.95], Dd = [-5.57, 16.86], G = [1.3, 15.82], H_ = [4.88, 16.5], G2 = [0.75, 18.1];
  post(A, SIDE); post(E, SIDE); post(F, LOW); post(B); post(C); post(Dd, LOW); post(G); post(H_); post(G2, LOW); slant(A, SIDE, B, 0); slant(E, SIDE, F, LOW); fence(B, C, 0); slant(C, 0, Dd, LOW); slant(G, 0, G2, LOW); fence(G, H_, 0); fence(H_, [8.8, 17.25], 0); fence([-13.6, 12.45], A, SIDE); fence(E, [-10.05, 21], SIDE); block(-10.2, 0, 20, 0.6, 1.76, 3.4, 1); block(-10.3, 0, 13.6, 0.9, 1.76, 0.9, 1);
  for (const [p, q] of [[[-9.3, 13.95], [-5.2, 14.75]], [[1.3, 16.0], [9, 17.4]]]) { const m = mix(p, q, 0.5); block(m[0], -0.5, m[1], far(p, q), 0.98, 0.5, 0.8, facing(p, q), 0.8); }
  const curtain = (a, b, y0, y1, d = 0.7, tone = 0.8) => { const m = mix(a, b, 0.5), n = round((y1 - y0) / 0.62), h = (y1 - y0) / n, L = far(a, b), k = round(L / 1.5), yaw = facing(a, b); block(m[0], (y0 + y1) / 2, m[1], L - 0.05, y1 - y0 - 0.04, d - 0.12, tone * 0.35, yaw); for (let j = 0; j < n; j++) for (let i = 0; i < k; i++) { const p = mix(a, b, (i + 0.5 + (j % 2 ? 0.2 : -0.2)) / k); block(p[0], y0 + (j + 0.5) * h, p[1], L / k - 0.03, h - 0.03, d + R(0.06), tone * R(0.8, 1.1), yaw, 0.85); } block(m[0], y1 + 0.02, m[1], L + 0.2, 0.2, d + 0.35, tone * 1.2, yaw); };
  { const a = at.away(1345, 53), b = at.away(1505, 53), p = at.away(1890, 45.6), q = at.away(2135, 38); fence(a, b, TOP, 0); fence(p, q, TOP, 0); curtain(a, b, 0, TOP - 0.1); curtain(p, q, 0, TOP - 0.1); for (const [m, n] of [[a, b], [p, q]]) for (const t of [0.02, 0.42, 0.98]) { const [x, z] = mix(m, n, t); put('hallPostFine', x, z, 0, 0.95, TOP); } }
  curtain([-7.4, -25.6], [-0.7, -25.2], HALF - 0.2, TOP - 0.1); curtain([7.0, -24], [10.6, -23.6], HALF - 0.2, TOP - 0.1); { const a = at.away(1225, 54), b = at.away(1470, 74), n = [-0.94, 0.34]; curtain([b[0] + n[0] * 3, b[1]], [a[0] + n[0] * 3, a[1]], 0, 16, 0.6, 0.4); }
  curtain([-6.4, -17.4], [-3.9, -17.1], 0, HALF - 0.1); curtain([7.8, -15.4], [10.8, -15.2], 0, HALF - 0.1);

  /* ---------- the floor: rings, and the carved bands between them ---------- */
  { const made = [0, 1].map(rosette); w.g.addEventListener('removed', () => { for (const m of made) { m.map.dispose(); m.normalMap?.dispose(); m.dispose(); } });
    for (const [x, z, q, k, a] of [[0, 0, 3.78, 0, 0.3], [-9.02, 7.02, 2.25, 0, 1], [6.25, 10.37, 2.18, 1, 0.2], [8.59, -8.11, 2.3, 1, 1], [7.34, 0.69, 1.55, 0, 2], [-7.94, -2.09, 1.5, 0, 3], [-7.37, -11.88, 2.15, 1, 2]]) { const m = new T.Mesh(new T.CircleGeometry(q, 72).rotateX(-PI / 2), made[k]); m.position.set(x, 0.03, z); m.rotation.y = a; m.receiveShadow = true; m.renderOrder = -1; m.name = 'rings'; w.g.add(m); } }
  const band = (u0, v0, u1, v1, W = 0.36) => { const a = px(u0, v0), b = px(u1, v1), L = far(a, b), n = round(L / 1.6), yaw = facing(a, b); for (const [d, wide, h, t] of [[0, W * 0.5, 0.03, 0.42], [W * 0.38, 0.09, 0.055, 0.8], [-W * 0.38, 0.09, 0.055, 0.8]]) for (let i = 0; i < n; i++) { const [x, z] = mix(a, b, (i + 0.5) / n); block(x + sin(yaw) * d, h / 2, z + cos(yaw) * d, L / n - 0.02, h, wide, t * R(0.85, 1.1), yaw); } };
  for (const b of [[905, 1196, 1312, 1021], [1440, 966, 1566, 904], [1318, 1232, 1548, 1054], [1640, 986, 1738, 902], [940, 962, 1312, 1016], [1085, 935, 1372, 966], [1690, 994, 2200, 1036], [1652, 1052, 2285, 1126]]) band(...b);

  /* ---------- altars and pedestals ---------- */
  const chest = (x, z, yaw, L, h, d, y = 0, foot = 2) => { const t = [cos(yaw), -sin(yaw)], n = [sin(yaw), cos(yaw)], b = (u, Y, v, w, q, e, tone, r) => block(x + t[0] * u + n[0] * v, y + Y, z + t[1] * u + n[1] * v, w, q, e, tone, yaw, r); for (let i = 0; i < foot; i++) b(0, 0.12 + i * 0.22, 0.1, L + 1.1 - i * 0.55, 0.24, d + 1 - i * 0.5, 0.95); const y0 = foot * 0.22, H1 = h - y0; b(0, y0 + H1 * 0.5, 0, L - 0.4, H1, d - 0.35, 0.7); b(0, y0 + 0.09, 0, L - 0.16, 0.18, d - 0.12, 0.9); b(0, h - 0.24, 0, L - 0.2, 0.12, d - 0.16, 0.9); b(0, h - 0.09, 0, L, 0.18, d, 1.15); for (const s of SIDES) b(s * (L / 2 - 0.3), y0 + H1 * 0.48, d / 2 - 0.14, 0.24, H1 - 0.3, 0.14, 0.9);
    for (const q of [-0.3, 0, 0.3]) { const r = min(H1 * 0.3, L * 0.13), X = x + t[0] * q * L + n[0] * (d / 2 - 0.15), Z = z + t[1] * q * L + n[1] * (d / 2 - 0.15); c.kit.add(new T.TorusGeometry(r, 0.045, 5, 18), STONE, { p: [X, y + y0 + H1 * 0.47, Z], r: [0, yaw, 0] }); for (let i = 0; i < 4; i++) c.kit.add(new T.TorusGeometry(r * 0.32, 0.03, 4, 9), STONE, { p: [X + t[0] * cos(i * H) * r * 0.42, y + y0 + H1 * 0.47 + sin(i * H) * r * 0.42, Z + t[1] * cos(i * H) * r * 0.42], r: [0, yaw, 0] }); }
    for (const u of [-0.3, 0, 0.3]) solid(x + t[0] * u * L, z + t[1] * u * L, d * 0.75); };
  const stump = (x, z, w, h, y = 0, yaw = 0) => { block(x, y + 0.15, z, w + 0.3, 0.3, w + 0.3, 0.9, yaw); block(x, y + h / 2, z, w, h, w, 0.75, yaw); block(x, y + h - 0.09, z, w + 0.2, 0.18, w + 0.2, 1.1, yaw); solid(x, z, w * 0.75); };
  chest(-12.95, 5.45, H, 4.1, 1.55, 1.3); chest(-11.7, -11.4, H - 0.13, 4.4, 1.45, 1.4); chest(-22.7, 11.1, 0.72, 3.7, 1.35, 1.2, SIDE); { const [x, z] = at.away(1747, 52.6); chest(x, z, -0.15, 4.3, 0.95, 1.4, 2.88, 0); { const [X, Z] = at.away(1746, 54); put('hallUnlitPorch', X, Z, -0.15, 0.15, 3.8); } }
  stump(12.0, 5.7, 1.15, 1.35); stump(12.4, -3.4, 1.0, 1.35); stump(12.1, -11.6, 1.1, 1.6); { const [x, z] = px(1268, 890); stump(x, z, 1.2, 1.4); } { const [x, z] = px(1468, 895); block(x, 0.55, z, 2.4, 0.2, 1.4, 1.1, 0.1); block(x, 0.25, z, 1.9, 0.5, 1.1, 0.7, 0.1); solid(x, z, 1.2); }
  // the ledge at the foot of the screen
  block(-13.1, 0.75, 10.6, 1.0, 1.5, 3.2, 0.75); block(-13.05, 1.52, 10.6, 1.2, 0.16, 3.4, 1.1); solid(-13, 10.4, 1); solid(-13, 9.2, 0.9);

  /* ---------- the chapel at the left, and the gallery over it ---------- */
  { const dark = 1.5, a = [-25.4, 13], b = [-20.4, 8.8], N = 8.9; curtain(a, b, SIDE, 9.2, 0.6, dark); curtain([-20.4, N], [-18.9, N], SIDE, 9.2, 0.5, dark); curtain([-24.9, 21], [-24.9, 12.8], SIDE, 9.2, 0.6, dark);
    for (let i = 0; i < 9; i++) { const x = -18.75 + (i + 0.5) * 0.43, t = abs((x + 16.85) / 1.9), y = 6 + 2.4 * max(0, 1 - t ** 1.7) ** 0.7; block(x, (y + 9.2) / 2, N, 0.44, 9.2 - y, 0.5, dark, 0, 0.9); } ogee([-18.8, N + 0.35], [-14.95, N + 0.35], 6, 2.4, 0.42, 0.95); ogee([-18.5, N + 0.5], [-15.2, N + 0.5], 6, 2.05, 0.3, 0.85);
    for (const [x, z, q] of [[-19.1, 9.5, 0.3], [-18.55, 9.1, 0.26], [-19.75, 9.4, 0.24], [-21.0, 10.1, 0.2], [-20.6, 9.75, 0.17]]) shaft(x, z, q, SIDE, 6, 0.95);
    // the niche of the saint
    const n = [0.693, 0.721], q = (t, d) => { const p = mix(a, b, t); return [p[0] + n[0] * d, p[1] + n[1] * d]; }; ogee(q(0.17, 0.5), q(0.62, 0.5), 5.2, 1.9, 0.3, 0.95); ogee(q(0.21, 0.42), q(0.58, 0.42), 5.2, 1.55, 0.2, 0.75); for (const t of [0.17, 0.62]) shaft(...q(t, 0.5), 0.15, SIDE, 5.3, 0.9); { const [x, z] = q(0.395, 0.33); block(x, 3.6, z, 2.4, 4.6, 0.12, 0.22, facing(a, b)); }
    // ribs of its vault, and the underside of the floor above
    const K = [-18.4, 13.9]; for (const [p, h] of [[[-15.6, 11.8], 1], [[-15.6, 16.6], 1], [[-20.4, 9.6], 1], [[-24.6, 12.8], 1], [[-24.6, 18], 1]]) { const N = 8; let was = [p[0], 5.9, p[1]]; for (let i = 1; i <= N; i++) { const t = i / N, m = mix(p, K, t), now = [m[0], 5.9 + 3.0 * sin(t * H) ** 0.8, m[1]], L = hypot(now[0] - was[0], now[2] - was[2]), l = hypot(L, now[1] - was[1]); S.slope((now[0] + was[0]) / 2, (now[1] + was[1]) / 2, (now[2] + was[2]) / 2, 0.28, 0.28, l + 0.1, atan2(now[1] - was[1], L), 0.75, atan2(now[0] - was[0], now[2] - was[2])); was = now; } }
    S.under(-20, 9.15, 15, 10.8, 12.4, 0.5); c.deck(9.55, [-21, 9.2], [-14.8, 9.2], [-14.8, 21], [-21, 21]);
    curtain([-20.4, 20], [-20.4, 9], 9.6, 21, 0.6, 1.7); curtain([-20.4, 9], [-18.2, 9], 9.6, 21, 0.5, 1.7); for (let i = 0; i < 8; i++) { const x = -18.1 + (i + 0.5) * 0.46, t = abs((x + 16.3) / 1.85), y = 14.4 + 3.4 * max(0, 1 - t ** 1.7) ** 0.7; block(x, (y + 21) / 2, 9, 0.47, 21 - y, 0.5, 1.7, 0, 0.9); } ogee([-18.2, 9.35], [-14.8, 9.35], 14.4, 3.4, 0.4, 0.8); for (const [x, z] of [[-18.4, 9.4], [-18.9, 9.5]]) shaft(x, z, 0.24, 9.6, 14.4, 0.65); }

  { const [x, z] = at.away(632, 36.5), q = 0.55; for (let i = 0; i < 4; i++) S.block(x - sin(q) * i * 0.35, 0.22 + i * 0.45, z - cos(q) * i * 0.35, 9 - i * 1.1, 0.46, 5.4 - i * 0.9, 1.5, q); chest(x - 0.6, z - 0.9, q, 3.6, 1.6, 1.3, 1.85, 0); solid(x, z, 3.2); }

  /* ---------- saints ---------- */
  { const [x, z] = at.away(150, 23.9), y = at.height(x, z, 876); put('hallSoulSaint', x, z, 0.72, 0.86, y); block(x, y - 0.35, z, 1.7, 0.7, 1.4, 0.8, 0.72); block(x, y - 1.1, z, 2.2, 1.2, 1.8, 0.7, 0.72); }
  for (const [u, v] of [[872, 865], [1120, 838]]) { const [x, z] = at.onX(u, -12.75), y = at.height(x, z, v); put('hallSoulSaint', x, z, H * 0.8, 0.7, y); }

  /* ---------- iron ---------- */
  for (const [x, z, k, y, a] of [[-13.0, 8.1, 1.12, 0, 0.2], [-12.7, 1.0, 1.12, 0, 0.9], [12.0, -1.5, 0.95, 0, 0.4]]) { put('hallCandelabra', x, z, a, k, y); solid(x, z, 0.5); }
  for (const [u, Z] of [[1458, 54], [1558, 54], [1915, 47], [2072, 41]]) { const [x, z] = at.away(u, Z), y = TOP; put('hallCandelabra', x, z, u, (at.height(x, z, 752) - y) / 2.81, y); }
  for (const [u, cap, Z, k = 1.27] of [[2003, 160, 20], [1993, 420, 36], [1986, 533, 54], [917, 372, 32.5], [1270, 508, 51], [1437, 562, 71]]) { const [x, z] = at.away(u, Z), y = at.height(x, z, cap); put('hallChandelier', x, z, u, k, y); c.slack([x, y, z], [x + 0.02, y + 9 + (Z < 30 ? 0 : 5), z], 0.01, Z < 40 ? 0.12 : 0.1); }
  const hung = (u, v, X = -12.7) => { const [x, z] = at.onX(u, X); return [x, at.height(x, z, v), z]; };
  c.slack(hung(527, 372), hung(842, 478), 2.3, 0.14); c.slack(hung(888, 520), hung(1102, 528), 2.0, 0.13); c.slack(hung(1120, 550), hung(1232, 588), 1.6, 0.13); c.slack(hung(527, 372), hung(530, 460), 0.01, 0.13);

  /* ---------- candles, where they are painted: column, row of the foot, row of the rim, how wide ---------- */
  const row = (y, L, k = 1) => { for (const [u, foot, top, wide, off] of L) { const [x, z] = px(u, foot, y), m = at.metre(x, z); candle(x, z, y, max(0.08, (foot - top) * m), (wide * m * k) / 2, !off); } };
  // the same on something at a known distance from the eye, or on a wall
  const upon = (Z, L) => { for (const [u, foot, top, wide] of L) { const [x, z] = at.away(u, Z), m = at.metre(x, z); candle(x, z, at.height(x, z, foot), (foot - top) * m, (wide * m) / 2); } }, wallc = (X, L) => { for (const [u, foot, top, wide] of L) { const [x, z] = at.onX(u, X), m = at.metre(x, z); candle(x, z, at.height(x, z, foot), (foot - top) * m, (wide * m) / 2); } };
  row(0, [[599, 1037, 1009, 13], [648, 1032, 1000, 13], [668, 1030, 1011, 9], [832, 1224, 1157, 22], [852, 1186, 1150, 17], [850, 1229, 1185, 19], [879, 1200, 1157, 17], [874, 1196, 1170, 8], [897, 1180, 1155, 10], [761, 1254, 1219, 15], [790, 1254, 1223, 14], [818, 1254, 1224, 17], [856, 985, 972, 8], [877, 987, 960, 10], [890, 987, 973, 9],
    [940, 1164, 1131, 13], [962, 1156, 1137, 10], [992, 1141, 1115, 11, 1], [984, 1142, 1122, 10, 1], [1027, 1128, 1091, 13], [1050, 1115, 1100, 9], [1058, 1116, 1080, 10], [1071, 1109, 1095, 8], [1082, 1101, 1072, 10], [1097, 1100, 1080, 10], [1102, 1093, 1068, 8], [1114, 1090, 1076, 8], [1138, 1072, 1052, 11], [1143, 1073, 1060, 8], [1158, 1067, 1060, 7], [1170, 1062, 1035, 11], [1181, 1058, 1047, 7], [1188, 1056, 1041, 6, 1], [1203, 1052, 1037, 8], [1221, 1045, 1023, 10], [1238, 1037, 1020, 7, 1], [1246, 1036, 1021, 8], [1258, 1035, 1005, 10], [1268, 1026, 1011, 9], [1279, 1022, 1010, 9],
    [1206, 1342, 1286, 25], [1147, 1373, 1343, 19], [1183, 1359, 1335, 18], [1173, 1385, 1353, 20], [1365, 1358, 1316, 20], [1417, 1370, 1336, 16], [1459, 1384, 1344, 17], [1502, 1385, 1355, 16], [1360, 1262, 1243, 17], [1341, 1257, 1247, 8],
    [1387, 1240, 1217, 11], [1420, 1233, 1217, 10, 1], [1404, 1225, 1190, 16], [1429, 1210, 1174, 16], [1462, 1180, 1138, 17], [1491, 1151, 1120, 14], [1503, 1157, 1136, 12], [1510, 1146, 1107, 15], [1525, 1125, 1098, 12], [1534, 1113, 1085, 11], [1543, 1118, 1095, 10], [1558, 1093, 1064, 12], [1568, 1092, 1072, 8, 1], [1574, 1070, 1046, 10], [1585, 1073, 1052, 9], [1594, 1069, 1046, 10], [1605, 1067, 1050, 7],
    [1386, 961, 950, 7], [1399, 960, 948, 7], [1411, 959, 948, 7], [1424, 956, 944, 7], [1432, 953, 937, 7], [1442, 952, 942, 7], [1450, 949, 938, 6], [1463, 942, 932, 6], [1470, 940, 922, 7], [1479, 936, 926, 6], [1485, 934, 925, 6], [1496, 929, 919, 6], [1504, 927, 916, 6], [1515, 922, 909, 6], [1526, 917, 905, 6], [1532, 915, 904, 6], [1539, 912, 900, 6], [1545, 909, 896, 6], [1550, 906, 895, 6], [1557, 903, 889, 6],
    [1670, 984, 970, 8], [1676, 984, 973, 7], [1687, 983, 965, 9], [1694, 975, 958, 7], [1698, 968, 950, 7], [1704, 965, 945, 8], [1707, 983, 970, 9], [1709, 962, 950, 6], [1715, 956, 940, 7], [1719, 953, 940, 6], [1722, 950, 935, 7], [1727, 945, 933, 6], [1731, 941, 925, 7], [1736, 938, 925, 6], [1740, 935, 915, 7], [1744, 928, 912, 6], [1738, 920, 908, 6], [1746, 920, 903, 7], [1750, 914, 900, 6], [1752, 907, 892, 6],
    [1126, 922, 911, 6], [1140, 920, 907, 7], [1157, 918, 905, 8], [1166, 918, 911, 6], [1245, 900, 889, 6], [1252, 899, 885, 6], [1259, 898, 888, 6], [1281, 894, 880, 6], [1288, 893, 883, 6], [2106, 946, 928, 8], [2126, 1010, 996, 10], [2155, 995, 977, 11], [2142, 1013, 1002, 10], [2157, 1014, 995, 9], [2165, 1026, 1014, 9],
    [2238, 1140, 1096, 17], [2198, 1146, 1133, 13], [2212, 1151, 1130, 14], [2251, 1167, 1126, 18], [2318, 1202, 1176, 17], [2347, 1220, 1190, 20], [2364, 1213, 1157, 20], [2395, 1229, 1192, 21]]);
  row(SIDE, [[262, 978, 962, 10], [280, 977, 962, 8, 1], [298, 977, 955, 10], [358, 1027, 1000, 15], [377, 1041, 1031, 8], [397, 1038, 1004, 14], [422, 1043, 1020, 13], [453, 1053, 1026, 13], [480, 1065, 1048, 12], [137, 1118, 1082, 23], [165, 1130, 1092, 18], [154, 1136, 1112, 11], [180, 1133, 1107, 14], [203, 1129, 1105, 15]]);
  row(0.02, [[229, 1250, 1222, 16], [254, 1250, 1223, 16]]); row(1.25, [[658, 1093, 1064, 19], [674, 1101, 1074, 14], [693, 1103, 1081, 13], [714, 1111, 1088, 11], [1428, 1281, 1253, 14], [1449, 1286, 1250, 18], [1471, 1291, 1274, 17], [1590, 1318, 1286, 18], [1621, 1320, 1288, 18], [1657, 1330, 1270, 26], [1679, 1337, 1316, 16]]);
  row(1.6, [[427, 961, 954, 9], [447, 965, 953, 10], [458, 962, 938, 13], [504, 962, 926, 16], [562, 948, 920, 15], [583, 948, 905, 13]]); row(1.55, [[705, 941, 917, 10], [723, 941, 922, 9], [734, 938, 906, 14], [742, 941, 924, 9], [758, 936, 884, 26], [779, 932, 903, 8], [790, 930, 892, 12], [806, 928, 902, 9], [821, 927, 911, 8]]);
  row(1.45, [[1174, 862, 850, 6], [1182, 862, 845, 6], [1196, 860, 833, 13], [1209, 859, 843, 6], [1219, 858, 838, 6], [1228, 857, 843, 6], [1259, 848, 835, 8], [1272, 848, 838, 8]]); row(1.36, [[2293, 1045, 1015, 18], [2306, 1058, 1048, 16], [2332, 1060, 1020, 20], [2361, 1063, 1044, 19], [2178, 936, 920, 8], [2185, 932, 914, 8]]); row(1.6, [[2128, 891, 875, 9], [2146, 895, 878, 9]]);
  row(0.66, [[1466, 870, 852, 8], [1480, 869, 858, 7]]); upon(22.7, [[96, 918, 892, 9], [110, 918, 890, 10], [121, 917, 901, 8], [173, 912, 888, 9], [182, 912, 895, 8], [228, 906, 893, 10], [208, 905, 868, 5]]); upon(15.4, [[53, 1024, 988, 22], [75, 1026, 1005, 12]]);
  upon(43.2, [[1486, 825, 806, 6], [1492, 826, 818, 5], [1505, 825, 813, 6], [1526, 825, 813, 6], [1535, 826, 817, 5], [1548, 824, 813, 6]]); upon(39, [[1824, 837, 823, 6], [1834, 837, 826, 6], [1861, 837, 824, 6], [1872, 837, 822, 7], [1884, 837, 823, 6], [1896, 882, 863, 8], [1906, 883, 872, 7]]);
  upon(53, [[1360, 795, 786, 6], [1415, 796, 789, 6], [1434, 796, 786, 6], [1440, 796, 788, 5], [1469, 796, 788, 6], [1478, 796, 785, 6]]); upon(41.5, [[2034, 836, 826, 6], [1992, 808, 797, 6], [2001, 808, 797, 6]]); upon(56, [[1272, 808, 800, 5], [1280, 808, 798, 5], [1290, 808, 800, 5]]);
  for (const u of [606, 612, 660, 684, 690]) upon(37, [[u, 806, u % 4 ? 786 : 770, 6]]);
  // two lines of them up the steps
  { const line = (P, n, Z, h) => { for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * (P.length - 1), k = min(P.length - 2, t | 0), [u, v, d] = mix(P[k], P[k + 1], t - k); upon(d + R(-0.4, 0.4), [[u + R(-7, 7), v + R(-1, 1), v - R(...h), R(4.5, 7)]]); } }; line([[1560, 900, 41], [1572, 884, 42.5], [1590, 866, 46], [1608, 856, 48], [1634, 830, 50], [1656, 814, 52.5], [1690, 800, 54]], 34, 0, [8, 16]); line([[1752, 905, 39.4], [1762, 886, 41], [1782, 872, 43], [1800, 856, 45.5], [1812, 834, 48], [1826, 812, 50.5]], 34, 0, [8, 16]); line([[1470, 868, 42], [1590, 862, 45]], 7, 0, [8, 12]); }
  // round the foot of the tower
  for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, t = R(), u = 1748 + s * (44 + 82 * t), v = 796 - 62 * R() * (1 - t * 0.5), Z = 60 - R(5); upon(Z, [[u, v, v - R(8, 17), R(4.5, 8)]]); } for (let i = 0; i < 16; i++) { const u = R(1905, 1990), v = R(790, 806); upon(50 + R(6), [[u, v, v - R(8, 20), R(5, 9)]]); } for (let i = 0; i < 9; i++) { const u = 1600 + R(-60, 30), v = 804; upon(57, [[u, v, v - R(8, 14), R(5, 7)]]); }
  wallc(-13.75, [[125, 338, 306, 18], [158, 350, 330, 16], [186, 358, 342, 14], [353, 392, 376, 13], [384, 393, 377, 14], [137, 424, 408, 14], [163, 428, 402, 17], [198, 434, 420, 12], [361, 467, 452, 8], [383, 466, 440, 14], [401, 467, 457, 10]]);
  wallc(12.3, [[2448, 205, 178, 20], [2510, 145, 120, 18], [2512, 240, 222, 14], [2443, 300, 276, 16], [2414, 325, 300, 15], [2262, 418, 400, 10], [2272, 410, 390, 11], [2292, 390, 368, 11], [2250, 484, 470, 10], [2290, 448, 432, 9], [2178, 508, 495, 8], [2166, 545, 532, 8], [2172, 540, 524, 7], [2126, 592, 577, 7], [2130, 588, 570, 7]]);

  /* ---------- wax that hangs, and wax that has run ---------- */
  const drip = (x, y, z, yaw, k) => put('hallSnuffDrip', x, z, yaw, k, y), dripw = (X, yaw, L) => { for (const [u, v, k] of L) { const [x, z] = at.onX(u, X); drip(x, at.height(x, z, v), z, yaw, k); } };
  dripw(-13.7, H, [[140, 340, 0.3], [178, 354, 0.32], [160, 432, 0.68], [205, 440, 0.34], [368, 394, 0.33], [392, 470, 0.62]]); dripw(12.2, -H, [[2404, 335, 0.62], [2428, 312, 0.45], [2498, 252, 0.55], [2458, 206, 0.3], [2526, 140, 0.34], [2250, 484, 0.62], [2285, 450, 0.55], [2170, 545, 0.55], [2125, 595, 0.5]]);
  for (const [x, y, z, yaw, k] of [[-12.28, 1.55, 6.8, H, 0.4], [-12.28, 1.55, 5.4, H, 0.36], [-12.28, 1.55, 3.9, H, 0.42], [-12.7, 1.55, 7.52, 0, 0.35], [-11, 1.45, -10.2, H, 0.4], [-11, 1.45, -12.4, H, 0.45], [-12.4, 1.6, 10.6, H, 0.4], [-12.4, 1.6, 9.4, H, 0.5], [11.35, 1.37, 5.6, -H, 0.5], [11.9, 1.37, 6.38, 0, 0.5], [12.3, 1.37, 6.38, 0, 0.36], [11.8, 1.37, -3.2, -H, 0.5], [12.2, 1.37, -2.82, 0, 0.4], [11.45, 1.6, -11.4, -H, 0.5], [11.9, 1.6, -10.98, 0, 0.45]]) drip(x, y, z, yaw, k);
  for (const [u, v, y, k, b = 0.15] of [[668, 1096, 1.22, 0.36], [700, 1106, 1.22, 0.36], [1449, 1294, 1.22, 0.3], [1610, 1322, 1.22, 0.42], [1660, 1336, 1.22, 0.4], [130, 1132, 0.9, 0.3], [175, 1140, 0.9, 0.35], [460, 1070, 0.9, 0.4]]) { const [x, z] = px(u, v, y); drip(x, y, z + b, 0.1, k); }
  for (const [Z, u, v, k] of [[43, 1504, 826, 0.7], [43, 1530, 826, 0.8], [38.8, 1832, 838, 0.8], [38.8, 1862, 838, 0.6], [52, 1424, 822, 0.7], [41, 2038, 838, 0.85], [40.6, 1466, 868, 0.7], [37.5, 1902, 885, 0.8]]) { const [x, z] = at.away(u, Z); drip(x, at.height(x, z, v), z, -0.1, k); }
  for (const [u, v, k, y = 0] of [[890, 1215, 0.42], [940, 1200, 0.4], [820, 1250, 0.35], [1010, 1130, 0.3], [1110, 1095, 0.3], [1130, 1310, 0.38], [1160, 1360, 0.4], [1440, 1225, 0.34], [1500, 1170, 0.36], [1545, 1130, 0.36], [1640, 1070, 0.45], [2180, 1155, 0.5], [2260, 1185, 0.55], [2330, 1215, 0.45], [2110, 1010, 0.5], [2060, 1005, 0.4], [2090, 950, 0.5], [2020, 925, 0.5], [1500, 905, 0.6], [1420, 965, 0.5], [890, 990, 0.35], [430, 1048, 0.4, SIDE], [180, 1130, 0.3, SIDE], [330, 1360, 0.5, LOW], [690, 1420, 0.4, LOW], [1700, 988, 0.5]]) { const [x, z] = px(u, v, y); c.spill(x, z, k * 1.7, y + 0.01); }

  /* ---------- what has fallen ---------- */
  // column and row of the middle, how far off, width, height and depth, and how it lies
  for (const [u, v, Z, W, h, d, yaw, pitch, roll, tone = 1.9] of [[1968, 878, 40.5, 3.0, 1.05, 1.15, -0.25, 0.1, -0.62], [1925, 874, 41.5, 1.5, 1.3, 1.2, 0.5, 0.2, 0.35], [1965, 906, 39.5, 1.5, 0.7, 0.8, 0.3, 0, -0.5], [2012, 916, 38.5, 0.95, 0.7, 0.8, 0.2, 0, 0.05], [2050, 903, 40, 1.4, 0.35, 0.8, 0.6, 0, 0.1], [2075, 918, 38, 0.6, 0.3, 0.5, 1, 0, 0.2],
    [1442, 855, 45, 2.0, 0.9, 1.0, 0.2, 0.1, 0.42], [1407, 878, 43.6, 1.9, 0.5, 0.8, 0.5, 0, 0.32], [1420, 886, 42.6, 1.3, 0.35, 0.6, 0.4, 0, 0.12], [1368, 850, 46, 1.0, 1.2, 0.9, 0.2, 0, -0.1], [1392, 846, 46.2, 0.9, 1.5, 0.8, 0.5, 0.1, 0.4], [1364, 872, 45, 0.9, 0.5, 0.9, 0.2, 0, 0.05], [1440, 890, 42, 0.7, 0.3, 0.5, 0.9, 0, 0.1],
    [60, 1310, 13.2, 1.7, 0.95, 1.3, 0.5, 0.35, 0.3, 2.2], [40, 1395, 12, 1.5, 0.8, 1.2, 1.1, -0.2, -0.25, 2.2], [130, 1420, 11.4, 1.0, 0.5, 0.8, 0.4, 0.1, 0.1, 2.2], [165, 1355, 12.4, 0.9, 0.45, 0.7, 0.9, 0.3, 0.45, 2.2], [10, 1440, 11, 1.2, 0.6, 1.0, 0.3, 0, 0.2, 2.2], [2150, 1296, 12.1, 0.3, 0.17, 0.26, 0.6, 0.2, 0.2], [2190, 1300, 11.9, 0.22, 0.14, 0.2, 0.2, 0.1, 0.3], [2010, 1384, 11, 0.24, 0.15, 0.2, 1, 0, 0.2], [1925, 1358, 11.4, 0.22, 0.1, 0.2, 0.7, 0, 0.1], [880, 1130, 16.6, 0.8, 0.1, 0.6, 0.6, 0.05, 0.06]]) { const [x, z] = at.away(u, Z); S.tilt(x, at.height(x, z, v), z, W, h, d, tone, yaw, pitch, roll); }
  solid(...at.away(1968, 40.5), 1.6); solid(...at.away(1925, 41.5), 1); solid(...at.away(1430, 45), 1.4); solid(...at.away(1375, 46), 1);
  solid(...px(2290, 1400), 1.1); solid(...px(2065, 1360), 0.5);
  for (const [x, y, z, k] of [[-12.4, 2.6, 8.6, 0.5], [-12.2, 3, 5.4, 0.5], [11.4, 2.6, 5.4, 0.9], [11.6, 5, 4.6, 0.7], [11.8, 2.8, 7.4, 0.8], [11.6, 2.8, -3, 0.9], [11.4, 2.8, -11.4, 0.8], [-22.4, 3.4, 11.4, 0.9], [-9.4, 1.8, 16.2, 0.7], [-7, 0.4, 16.4, 0.6], [-4, 0.6, 17.4, 0.6], [-1, 0.8, 17.2, 0.6]]) glow(x, y, z, k);
  for (let i = 0; i < 6; i++) for (const e of [-1.6, 1.6]) { const t = i / 5; glow(2 + t * 2.2 + e, 1 + t * 2.4, -16 - t * 13, 0.7); } for (const [x, z] of [[-2.8, -17.6], [8, -17.2]]) for (const y of [2, 3.6, 5.4]) glow(x, y, z, 0.7);
  c.lamp(-20.6, 4.4, 13.6, 3.4, 0xffb060, 10); c.lamp(-16.8, 13, 14, 1.6, 0xffc080, 9); c.lamp(-10.4, 4, 1.2, 1.2, 0xffb868, 6); c.lamp(-10.2, 4, -9, 1.2, 0xffb868, 6);
  beyond(c, block);
  S.mesh(); if (c.lit) { const m = new T.MeshBasicMaterial({ vertexColors: true }), o = new T.Mesh(c.lit.build(), m); o.name = 'wax'; w.g.add(o); w.g.addEventListener('removed', () => m.dispose()); }
}
const STONE = [0x6a6054, 0x9a8c7a];

// The haze behind the screen, the windows in it, the light it throws over the floor, and the night round the tower
let soft; const puff = () => { if (soft) return soft; const q = document.createElement('canvas'); q.width = q.height = 256; const x = q.getContext('2d'), R = rng(71); for (let i = 0; i < 60; i++) { const a = R(TAU), d = R(0, 78), r = R(26, 50), X = 128 + cos(a) * d, Y = 128 + sin(a) * d * 0.7, g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); } soft = new T.CanvasTexture(q); soft.userData.keep = true; return soft; };
function beyond(c, block) {
  const { at, w } = c, mats = [], own = (m) => (mats.push(m), m); w.g.addEventListener('removed', () => { for (const m of mats) { if (m.map && m.map !== soft) m.map.dispose(); m.dispose(); } });
  // a sheet of haze at a painted place. inside(eye): how much of it is left for whoever looks from there
  const sheet = (P, colour, opacity, { map = puff(), order = 6, inside, more } = {}) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P.flat(), 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); g.setIndex([0, 3, 2, 0, 2, 1]); const m = own(new T.MeshBasicMaterial({ map, color: colour, opacity, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, ...more })), o = new T.Mesh(g, m); o.name = 'mist'; o.renderOrder = order; if (inside) o.onBeforeRender = (_, __, eye) => { m.opacity = opacity * inside(eye.matrixWorld.elements); }; w.g.add(o); return o; };
  const onX = (X, u0, v0, u1, v1) => { const a = at.onX(u0, X), b = at.onX(u1, X), p = ([x, z], v) => [x, at.height(x, z, v), z]; const ya = p(a, v0)[1], yb = p(a, v1)[1]; return [[a[0], ya, a[1]], [b[0], ya, b[1]], [b[0], yb, b[1]], [a[0], yb, a[1]]]; };
  const out = (e) => max(0, min(1, (e[12] + 14) / 5)), mist = (u, v, Z, W, h, colour, opacity, order = 6) => { const m = Z / at.f, [x, z] = at.away(u, Z), y = at.height(x, z, v), r = [(cos(at.yaw) * W * m) / 2, (sin(at.yaw) * W * m) / 2], d = (h * m) / 2; return sheet([[x - r[0], y + d, z - r[1]], [x + r[0], y + d, z + r[1]], [x + r[0], y - d, z + r[1]], [x - r[0], y - d, z - r[1]]], colour, opacity, { order }); };
  // the haze itself: brightest where the windows are, thin at the floor and under the vault
  const veil = () => { const q = document.createElement('canvas'); q.width = 256; q.height = 256; const x = q.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); for (const [t, a] of [[0, 0.1], [0.2, 0.55], [0.4, 1], [0.55, 0.9], [0.8, 0.62], [1, 0.4]]) g.addColorStop(t, `rgba(255,255,255,${a})`); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.globalCompositeOperation = 'destination-in'; const h = x.createLinearGradient(0, 0, 256, 0); for (const [t, a] of [[0, 0], [0.08, 1], [0.85, 1], [1, 0]]) h.addColorStop(t, `rgba(0,0,0,${a})`); x.fillStyle = h; x.fillRect(0, 0, 256, 256); return new T.CanvasTexture(q); }, hz = veil();
  const flat = (X, z0, z1, y0, y1, colour, a) => sheet([[X, y1, z0], [X, y1, z1], [X, y0, z1], [X, y0, z0]], colour, a, { map: hz, order: 5, inside: out });
  flat(-26.5, 14, -26, -1, 24, 0xd4ae78, 0.85); flat(-21, 7, -22, -1, 24, 0xbc9560, 0.5); flat(-16.4, 6.5, -20.6, 0, 18, 0xa07c4c, 0.4);
  // the wall behind it goes on up to the vault
  for (let j = 0; j < 7; j++) block(-28.7, 15.4 + j * 1.5, -5, 0.4, 1.48, 33, 0.9 - j * 0.04);
  // two tall windows
  { const q = document.createElement('canvas'); q.width = 256; q.height = 512; const x = q.getContext('2d'); x.beginPath(); x.moveTo(6, 512); x.lineTo(6, 170); x.quadraticCurveTo(10, 60, 128, 4); x.quadraticCurveTo(246, 60, 250, 170); x.lineTo(250, 512); x.closePath(); const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#fff6d6'); g.addColorStop(1, '#f0d9a2'); x.fillStyle = g; x.fill(); x.save(); x.clip(); x.strokeStyle = 'rgba(120,96,58,.45)'; x.lineWidth = 3; for (let i = -12; i < 24; i++) { x.beginPath(); x.moveTo(i * 36, 0); x.lineTo(i * 36 + 300, 512); x.moveTo(i * 36, 0); x.lineTo(i * 36 - 300, 512); x.stroke(); } x.lineWidth = 9; x.strokeStyle = 'rgba(90,70,42,.75)'; for (const X of [88, 168]) { x.beginPath(); x.moveTo(X, 0); x.lineTo(X, 512); x.stroke(); } x.restore(); const map = new T.CanvasTexture(q); for (const [u0, v0, u1, v1] of [[560, 385, 640, 575], [718, 395, 800, 580], [895, 520, 960, 640]]) sheet(onX(-27.6, u0, v0, u1, v1), new T.Color(1.9, 1.7, 1.25), 0.9, { map, order: 5.5 }); }
  // its light on the floor: whatever lies there, made brighter
  { const S = 512, x0 = -14, z0 = -13, L = 26, q = document.createElement('canvas'); q.width = q.height = S; const k = q.getContext('2d'); k.fillStyle = '#000'; k.fillRect(0, 0, S, S); k.globalCompositeOperation = 'lighter'; const poly = (P, a, blur) => { const V = P.map(([u, v]) => { const [x, z] = at.floor(u, v); return [((x - x0) / L) * S, ((z - z0) / L) * S]; }), mx = V.reduce((s, p) => s + p[0], 0) / V.length, my = V.reduce((s, p) => s + p[1], 0) / V.length; for (let i = 0; i < 12; i++) { const f = 1 + (blur * (i - 5)) / 12; k.fillStyle = `rgba(255,214,150,${a / 12})`; k.beginPath(); V.forEach(([X, Y], j) => k[j ? 'lineTo' : 'moveTo'](mx + (X - mx) * f, my + (Y - my) * f)); k.fill(); } };
    poly([[935, 962], [940, 905], [1010, 905], [1250, 936], [1390, 966], [1330, 1010], [1240, 1008]], 0.9, 0.35); poly([[1330, 1010], [1400, 972], [1560, 990], [1500, 1040], [1390, 1040]], 0.45, 0.6); poly([[860, 1030], [900, 1010], [960, 1022], [985, 1065], [900, 1062]], 0.5, 0.6); poly([[1190, 1130], [1300, 1085], [1420, 1110], [1330, 1170]], 0.4, 0.7); poly([[1050, 1180], [1140, 1140], [1190, 1170], [1090, 1215]], 0.22, 0.7);
    const map = new T.CanvasTexture(q), g = new T.PlaneGeometry(L, L).rotateX(-PI / 2), m = own(new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.DstColorFactor, blendDst: T.OneFactor })); m.color.set(7, 6.2, 4.8); const o = new T.Mesh(g, m); o.position.set(x0 + L / 2, 0.075, z0 + L / 2); o.renderOrder = 3; o.name = 'mist'; w.g.add(o); }
  // cloud, the glow round the tower and its smoke
  for (const [u, v, W, h, k, a] of [[1650, 200, 1700, 900, 0x3a4456, 0.9], [1600, 600, 1500, 640, 0x4a5466, 0.95], [1560, 230, 560, 240, 0x748296, 0.6], [1500, 170, 300, 160, 0x748296, 0.6], [1720, 120, 420, 200, 0x5a6880, 0.5], [1960, 600, 400, 300, 0x66707f, 0.7], [1560, 600, 260, 300, 0x66707f, 0.6]]) mist(u, v, 150, W, h, k, a, 3); mist(1752, 620, 92, 620, 560, 0x8a6a4c, 0.35, 3); mist(1752, 790, 62, 560, 150, 0xb88a58, 0.35, 6); mist(1785, 300, 88, 120, 170, 0x8a827c, 0.3, 4); mist(1805, 215, 88, 170, 170, 0x7c7672, 0.26, 4); mist(1790, 130, 88, 220, 170, 0x6c6866, 0.18, 4); { const Q = rng(77), V = []; for (let i = 0; i < 60; i++) { const Z = Q(40, 80), [x, z] = at.away(1748 + (Q() - 0.5) * (Q() < 0.6 ? 340 : 900), Z); V.push(x, at.height(x, z, 90 + Q() * 560), z); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); const o = new T.Points(g, own(new T.PointsMaterial({ color: new T.Color(1.7, 0.8, 0.32), size: 1.7, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8, depthWrite: false }))); o.name = 'sparks'; w.g.add(o); }
  // what else still stands out there: a pier with a bridge to it, another at the left, and a gable in the haze
  const lump = (u0, v0, u1, v1, Z, tone, d = 2) => { const m = Z / at.f, n = max(1, round(((v1 - v0) * m) / 1.1)), R = c.R; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, e = i < 2 ? R(0, 0.3) : R(0.05), a = at.away(u0 + (u1 - u0) * e, Z), b = at.away(u1 - (u1 - u0) * (i < 2 ? R(0.25) : R(0.05)), Z), y = at.height(...a, v0 + (v1 - v0) * t); block((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2, far(a, b), ((v1 - v0) * m) / n - 0.05, d, tone * 2 * R(0.8, 1.15), -at.yaw, 0.9); } };
  lump(1990, 690, 2064, 830, 72, 1.0, 3); lump(1548, 668, 1590, 830, 72, 1.1, 3); lump(1998, 676, 2030, 692, 72, 1.0); for (let i = 0; i < 9; i++) { const t = i / 8, u = 1838 + t * 160, v = 696 + 44 * t * t + 6 * t; lump(u - 10, v, u + 11, v + 22 + 40 * abs(t - 0.45) ** 1.5, 73, 1.0, 2.4); }
}

// What has a light of its own, or stands so near to a hundred flames that it seems to: colour and how much of it, by the name of the model
function lantern(c, kinds) {
  const made = {}; c.w.g.addEventListener('childadded', ({ child }) => { const k = kinds[child.name]; if (!k) return; child.traverse((o) => { if (!o.isMesh) return; const base = o.material, key = child.name + base.uuid; if (!made[key]) { const m = (made[key] = base.clone()); m.onBeforeCompile = base.onBeforeCompile; m.customProgramCacheKey = base.customProgramCacheKey; m.emissiveMap = m.map; m.emissive.set(k[0]); m.emissiveIntensity = k[1]; } o.material = made[key]; }); });
  c.w.g.addEventListener('removed', () => { for (const m of Object.values(made)) m.dispose(); });
}
// The same darker, by the name of the model
function dim(c, kinds) {
  const made = {}; c.w.g.addEventListener('childadded', ({ child }) => { const k = kinds[child.name]; if (!k) return; child.traverse((o) => { if (!o.isMesh) return; const base = o.material, key = k + base.uuid; if (!made[key]) { const m = (made[key] = base.clone()); m.onBeforeCompile = base.onBeforeCompile; m.customProgramCacheKey = base.customProgramCacheKey; m.color.multiplyScalar(k); } o.material = made[key]; }); });
  c.w.g.addEventListener('removed', () => { for (const m of Object.values(made)) m.dispose(); });
}
// the paving of this floor is laid in smaller stones than that of the other halls
function own(c) {
  let m; c.w.g.addEventListener('childadded', ({ child }) => { if (child.material !== paving() || child.userData.plain) return; if (!m) { const base = paving(); m = base.clone(); m.onBeforeCompile = base.onBeforeCompile; m.customProgramCacheKey = base.customProgramCacheKey; for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) { m[k] = m[k].clone(); m[k].repeat.set(1.65, 1.65); m[k].needsUpdate = true; } } child.material = m; m.color.set(1.5, 1.33, 1.12); });
  c.w.g.addEventListener('removed', () => { if (!m) return; for (const k of ['map', 'normalMap', 'roughnessMap']) m[k]?.dispose(); m.dispose(); });
}

// A round of worn flags let into the floor: a kerb, stones in rays, a carved band and a plain eye. ringed: with eight small circles between
function rosette(ringed) {
  const S = 1024, M = 4, R = rng(311 + ringed * 77), k = paint(S), tone = (q) => { const v = R(-6, 6); return `rgb(${(134 * q + v) | 0},${(121 * q + v) | 0},${(104 * q + v * 0.8) | 0})`; }; k.translate(S / 2, S / 2); k.scale(S / 2 / M, S / 2 / M);
  const disc = (x, y, r, col) => { k.fillStyle = col; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill(); }, ring = (r, W, col, x = 0, y = 0) => { k.lineWidth = W; k.strokeStyle = col; k.beginPath(); k.arc(x, y, r, 0, TAU); k.stroke(); }, groove = (r, W = 0.05) => { ring(r, W, 'rgba(20,14,10,.85)'); ring(r - W * 0.8, W * 0.6, 'rgba(214,192,156,.35)'); };
  const course = (r0, r1, n, lo = 0.84, hi = 1.06) => { let a = R(TAU); const end = a + TAU; while (a < end - 1e-3) { let q = (TAU / n) * R(0.7, 1.35); if (end - a - q < (TAU / n) * 0.5) q = end - a; const g = 0.022, b = a + q; k.beginPath(); k.arc(0, 0, r1 - g, a + g / r1, b - g / r1); k.arc(0, 0, r0 + g, b - g / max(0.2, r0), a + g / max(0.2, r0), true); k.closePath(); k.fillStyle = tone(R(lo, hi)); k.fill(); if (R() < 0.35) { const t = a + q * R(0.25, 0.75); k.lineWidth = 0.02; k.strokeStyle = 'rgba(20,14,10,.8)'; k.beginPath(); k.moveTo(cos(t) * r0, sin(t) * r0); k.lineTo(cos(t + R(-0.08, 0.08)) * (r0 + r1) / 2, sin(t) * (r0 + r1) / 2); k.lineTo(cos(t + 0.05) * r1, sin(t + 0.05) * r1); k.stroke(); } a = b; } };
  disc(0, 0, M, '#2a211a'); course(3.3, 3.98, 26, 0.9, 1.08); course(2.62, 3.22, 18); course(1.7, 2.62, 13); course(1.12, 1.62, 16, 0.9, 1.05); disc(0, 0, 1.1, tone(1)); for (const q of [3.94, 3.26, 1.68, 1.1]) groove(q); groove(3.12, 0.035); groove(1.52, 0.03); groove(0.72, 0.03);
  if (ringed) for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, x = cos(a) * 2.45, y = sin(a) * 2.45; disc(x, y, 0.5, tone(1.02)); ring(0.5, 0.05, 'rgba(20,14,10,.8)', x, y); ring(0.36, 0.035, 'rgba(20,14,10,.6)', x, y); ring(0.44, 0.03, 'rgba(214,192,156,.3)', x, y); }
  for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; k.lineWidth = 0.02; k.strokeStyle = 'rgba(20,14,10,.55)'; k.beginPath(); k.arc(cos(a) * 1.4, sin(a) * 1.4, 0.075, 0, TAU); k.stroke(); }
  k.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 26; i++) { const a = R(TAU), d = Math.sqrt(R()) * M, x = cos(a) * d, y = sin(a) * d, r = R(0.4, 1.4), g = k.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, R() < 0.65 ? `rgba(20,14,10,${R(0.1, 0.3)})` : `rgba(200,170,128,${R(0.05, 0.14)})`); g.addColorStop(1, 'rgba(20,14,10,0)'); k.fillStyle = g; k.fillRect(x - r, y - r, 2 * r, 2 * r); } for (let i = 0; i < 26000; i++) { const a = R(TAU), d = Math.sqrt(R()) * M; k.fillStyle = R() < 0.6 ? `rgba(20,14,10,${R(0.06, 0.28)})` : `rgba(214,194,160,${R(0.03, 0.12)})`; k.fillRect(cos(a) * d, sin(a) * d, R(0.008, 0.024), R(0.008, 0.02)); }
  return lit(stone(k, 1.6, true), 'hall rings');
}

// Worked stone without a joint in it, for steps and sills: eight metres a sheet
function dressed() {
  const S = 1024, k = paint(S), Q = rng(8841); k.fillStyle = '#7a6e61'; k.fillRect(0, 0, S, S);
  for (let i = 0; i < 90; i++) { const r = Q(30, 160), x = Q(r, S - r), y = Q(r, S - r), g = k.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, Q() < 0.6 ? `rgba(24,17,12,${Q(0.06, 0.2)})` : `rgba(200,180,150,${Q(0.05, 0.14)})`); g.addColorStop(1, 'rgba(24,17,12,0)'); k.fillStyle = g; k.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 26; i++) { let x = Q(60, S - 60), y = Q(60, S - 60); k.lineWidth = Q(1, 2); k.strokeStyle = 'rgba(24,16,12,.55)'; k.beginPath(); k.moveTo(x, y); for (let j = 0; j < 4; j++) k.lineTo(x = min(1, max(0, (x + Q(-26, 26)) / S)) * S, y = min(1, max(0, (y + Q(4, 22)) / S)) * S); k.stroke(); }
  for (let i = 0; i < 60000; i++) { k.fillStyle = Q() < 0.6 ? `rgba(20,14,10,${Q(0.06, 0.3)})` : `rgba(214,194,164,${Q(0.03, 0.14)})`; k.fillRect(Q(S), Q(S), Q(1, 4), Q(1, 3)); }
  const m = lit(stone(k, 1.4), 'hall flags'); m.roughness = 0.75; return m;
}

/* ---------- plain stone, wax and iron made here ---------- */
// Blocks in the stone of the floor, which takes the light of the candles. tone: how pale
function mason(c) {
  const pos = [], nor = [], uv = [], col = [], ix = [], M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), one = new T.Vector3(1, 1, 1), v = new T.Vector3();
  const put = (g, x, y, z, tone, yaw, pitch = 0, riser = 1, tile = 8, wrap) => {
    const P = g.attributes.position, N = g.attributes.normal, n0 = pos.length / 3, a = c.R(1), b = c.R(1); M.compose(v.set(x, y + c.base, z).clone(), Q.setFromEuler(E.set(pitch, yaw, 0, 'YXZ')), one);
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const n = [N.getX(i), N.getY(i), N.getZ(i)], [s, t] = abs(n[1]) > 0.5 ? [v.x, v.z] : abs(n[0]) > 0.5 ? [v.z, v.y] : [v.x, v.y]; if (wrap) uv.push(g.attributes.uv.getX(i) * wrap[0] + a, g.attributes.uv.getY(i) * wrap[1] + b); else uv.push(s / tile + a, t / tile + b); v.applyMatrix4(M); pos.push(v.x, v.y, v.z); v.set(...n).applyQuaternion(Q); nor.push(v.x, v.y, v.z); const q = abs(n[1]) > 0.5 ? tone : tone * riser; col.push(q, q * 0.97, q * 0.92); }
    for (const i of g.index.array) ix.push(n0 + i);
  };
  return {
    block: (x, y, z, w, h, d, tone = 1, yaw = 0, riser = 1, tile = 8) => put(box(w, h, d), x, y, z, tone, yaw, 0, riser, tile), slope: (x, y, z, w, h, d, a, tone = 1, yaw = 0) => put(box(w, h, d), x, y, z, tone, yaw, -a, 0.8),
    turned: (L, x, y, z, tone = 1, n = 8) => { const g = new T.LatheGeometry(L.map(([r, h]) => new T.Vector2(r, h)), n), q = max(...L.map((p) => p[0])) * TAU / 8, h = L.at(-1)[1] / 8; put(g, x, y, z, tone, 0, 0, 1, 8, [q, h]); },
    tilt: (x, y, z, w, h, d, tone, yaw, pitch, roll) => put(box(w, h, d).rotateZ(roll), x, y, z, tone, yaw, pitch, 0.75, 5),
    under: (x, y, z, W, D, tone) => put(new T.PlaneGeometry(W, D).rotateX(PI / 2), x, y, z, tone, 0),
    mesh() { const g = new T.BufferGeometry(); for (const [k, A] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new T.Float32BufferAttribute(A, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const stuff = dressed(), m = new T.Mesh(g, stuff); c.w.g.addEventListener('removed', () => { stuff.map.dispose(); stuff.normalMap?.dispose(); stuff.dispose(); }); m.receiveShadow = m.castShadow = true; m.name = 'flags'; m.userData.plain = true; c.w.g.add(m); },
  };
}
// One candle of the size it is painted, burning. All of them are one mesh
const WAX = [0x84522f, 0xf6c48c];
const candles = (c) => (x, z, y, h, r, on = true) => {
  const { R, w } = c, a = R(TAU), t = (r *= 0.9) * R(0.86, 0.98), kit = (c.lit ??= new Kit()); kit.add(cyl(t, r * 1.04, h, 8), on ? WAX : [0x4e3826, 0x96774f], { p: [x, y + h / 2, z], r: [R(-0.03, 0.03), a, R(-0.03, 0.03)] }); kit.add(cyl(r * 1.15, r * 1.7, h * 0.12, 8), on ? [0x6b5136, 0x9a7c54] : [0x3a2a1c, 0x6e563c], { p: [x, y + h * 0.05, z], r: [0, a, 0] });
  for (let i = 0; i < 2; i++) { const b = a + i * 2.6 + R(0.8), l = h * R(0.25, 0.7); kit.add(cyl(r * 0.16, r * 0.24, l, 4), on ? [0x9c7448, 0xf2cc96] : [0x4e3a26, 0xa48660], { p: [x + sin(b) * r * 0.98, y + h - l / 2, z + cos(b) * r * 0.98] }); }
  if (!on) return; const k = min(1.5, 0.55 + r * 3.2); (w.wicks ??= []).push([x, y + h + 0.06, z, 0.21 * k]); w.halos.push([x, y + h + 0.2, z, 0.95 * k, 0xffb05a]);
};
