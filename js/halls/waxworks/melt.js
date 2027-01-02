// Wax where it was left to run: no two places alike. A ledge may be empty but for a few stubs, carry one great heap to one side, or two tall candles
// and nothing else; and down some of the piers it has come all the way, one body of it, from the capital to the flags.
import { bank as heap } from '../wax.js';
const { sin, cos, PI, min, max, abs, round, sqrt, exp } = Math, TAU = PI * 2;
export const OLD = 3.3; // heat above 3: thick old wax, pale all through (waxen, ../wax.js)

// a few long ones close together, short ones beside them, and then nothing: [where, how long, how thick]
export function drips(R, w, long, n = 5) {
  const at = R(-0.24, 0.24) * w, L = []; for (let i = 0; i < n; i++) { const near = i < 2 || R() < 0.5; L.push([near ? at + R(-0.16, 0.16) * w : R(-0.44, 0.44) * w, long * (i === 0 ? R(0.8, 1) : near ? R(0.3, 0.72) : R(0.08, 0.26)), i === 0 ? R(0.1, 0.15) : R(0.045, 0.095)]); } return L;
}
// a drop of wax over an edge, warm and thick
export const spillOver = (X, x, y, z, n, w, long, more = {}) => X.run(x, y, z, n, w, drips(X.R, w, long, more.n ?? 5), { join: 0.48, deep: 0.5, out: 0.13, h: OLD, wide: 0.2, cap: 1.1, ...more });

// One body of wax down a round shaft. (x, z): its middle, r: how thick it is, y0 - y1: from the floor to where the wax begins, a: which way it faces, half:
// how far round it reaches, foot: how far it has run out below. It came in many floods, one over the other: each swells towards its lower edge and ends
// there in drips of every length, and the next one shows from under it
export function cascade(X, x, z, r, y0, y1, a, { half = 1.25, foot = 0.7, short = 0.62, thick = 0.16, lip = 0.3 } = {}) {
  const R = X.R, H = y1 - y0, s0 = R(TAU), s1 = R(TAU), s2 = R(TAU), mid = R(-0.25, 0.25), hash = (i, j) => { const v = sin(i * 12.99 + j * 78.23 + s0) * 43758.55; return v - Math.floor(v); };
  const comb = (q, j) => { const i = Math.floor(q), f = q - i; return sin(PI * f) ** 1.6 * (0.15 + 0.85 * hash(i, j) ** 2); }; // drips side by side, no two as long
  const long = (s) => min(1.3, short + 1.5 * (1 - min(1, abs(s - mid) / 0.62)) + 0.42 * (0.5 + 0.5 * sin(s * 9 + s0) * sin(s * 5.3 + s1))); // which of its streams have reached the floor
  const ends = (s) => min(0.97, 0.34 + 0.56 * max(0, 1 - abs(s - mid) * 1.1) ** 1.4 + 0.08 * sin(s * 6 + s1)); // it set before it got there
  const count = max(3, round(H / 0.85)), floods = Array.from({ length: count }, (_, j) => ({ at: ((j + 0.75 + 0.5 * (hash(j, 5) - 0.5)) / count) * H, big: 0.55 + 0.75 * hash(j, 9), lean: (hash(j, 3) - 0.5) * 1.1, n: 3 + 1.8 * hash(j, 7) }));
  X.grid(84, 42, (t, u) => {
    const s = u * 2 - 1, D = t * H, k = 1 - t, d = a + half * s * (1 - 0.3 * (lip ? 0 : max(0, 1 - D / 2.5))) + 0.03 * sin(t * 9 + s0), L = foot ? long(s) : ends(s), side = 1 - s ** 6, low = max(0, 1 - (k * H) / (0.5 + foot)), high = max(0, 1 - D / 0.8), end = min(1, max(-1.4, ((L - t) * H) / 0.5));
    let swell = 0, pale = 0.35; for (const [j, q] of floods.entries()) { const e = q.at + q.lean * s + 0.16 * sin(s * 5 + j * 2 + s1) + 0.75 * comb(s * q.n + j * 0.37 + 8, j) - D; if (e <= 0) { if (e > -0.3) pale -= 0.1 * (1 + e / 0.3); continue; } const v = q.big * (1 - 0.86 * min(1, e / 1.15)) * sin(min(1, e / 0.3) * PI / 2); if (v > swell) { swell = v; pale = max(pale, 0.42 + 0.45 * v); } }
    const lump = 0.5 + 0.28 * sin(s * 4.1 + D * 1.9 + s2) + 0.22 * sin(s * 7.7 - D * 3.1 + s1);
    let T = (thick * (0.3 + 1.9 * swell) + 0.2 * lump) * side; T = L >= 1 ? T : T * max(0, end) - 0.2 * max(0, -end); T += lip * high ** 1.5 * side; if (L >= 0.98) T += foot * low ** 2 * (0.66 + 0.2 * sin(s * 11 + s0) + 0.14 * sin(s * 23 + s2)) * side;
    if (!lip) T -= 0.55 * max(0, 1 - D / (0.4 + 3.4 * abs(s - mid) ** 1.3 + 0.3 * sin(s * 7 + s2) ** 2)); // it begins as one tongue on the bare shaft, and grows wider
    T -= 0.14 * (1 - side); return [x + sin(d) * (r + T), y0 + k * H + 0.02, z + cos(d) * (r + T), 3 + min(0.95, pale + 0.3 * lump - 0.08 + 0.1 * low)];
  });
}
// The same on the piers of the crossing and the hall: broad skins that lie close round the shaft, and thick single runs over them, each straight down and
// round at its end. Where they have reached the floor they spread in a wide foot. Nothing is broken and nothing is marbled: the colour follows the shape
export function runs(X, x, z, r, y0, y1, a, { half = 1.25, foot = 0.7, thick = 0.16, lip = 0.3 } = {}) {
  const R = X.R, H = y1 - y0, s0 = R(TAU), wide = half * r, list = [];
  const put = (n, w0, w1, k0, k1, long) => { for (let i = 0; i < n; i++) { const s = ((i + 0.5) / n * 2 - 1) * 0.9 + R(-0.08, 0.08); list.push([s, R(w0, w1) / wide, R(k0, k1) * thick, long(s) * H, R(TAU)]); } };
  put(5, 0.42, 0.66, 0.45, 0.85, (s) => (foot && abs(s) < 0.3 ? 1.4 : R(0.2, 0.75) * (1.1 - 0.5 * abs(s))) * (foot ? 1 : 0.9 - 0.4 * abs(s))); // skins
  put(round(wide * 2.7), 0.11, 0.24, 0.9, 1.8, (s) => (foot && R() < 0.3 ? 1.4 : R(0.2, 0.9) * (1 - 0.3 * abs(s)))); // runs
  X.grid(46, 64, (t, u) => {
    const s = u * 2 - 1, D = t * H, left = H - D, high = max(0, 1 - D / 0.9), low = max(0, 1 - left / (0.45 + foot * 1.1)), side = 1 - abs(s) ** 7; let sum = 0;
    for (const [m, w, k, L, q] of list) { const d = (s - m - 0.02 * sin(D * 0.9 + q)) / w, e = max(0, 1 - (L - D) / 0.28), c2 = d * d + (L - D < 0 ? 9 : e * e); if (c2 < 1) sum += (k * sqrt(1 - c2) * (1 + 0.55 * exp(-(((L - D - 0.2) / 0.22) ** 2)) + 0.1 * sin(D * 1.3 + q))) ** 4; }
    let T = sum ** 0.25; const body = min(1, T / thick); T -= T < 0.02 ? 0.2 : 0.05; T = T * side + lip * high ** 1.6 * side * (0.55 + 0.45 * sin(s * 5 + s0));
    const tongue = 0.62 + 0.25 * sin(s * 6 + s0) + 0.13 * sin(s * 11 + s0 * 2); if (foot) T += foot * low ** 2.2 * tongue * max(0, 1 - s * s) ** 0.5;
    T -= 0.14 * (1 - side); const d = a + half * s; return [x + sin(d) * (r + T), y0 + left + 0.02, z + cos(d) * (r + T), 3 + min(0.85, 0.12 + 0.44 * body + 0.2 * high + 0.14 * low)];
  });
}
const ledge = (S, F, w, h, k) => { const [x, y, z] = F.world([0, 0, 0]), n = F.world([0, 0, 1]), yaw = Math.atan2(n[0] - x, n[2] - z); return { x, y, z, yaw, n: [n[0] - x, n[2] - z] }; };
// what stands on a ledge w wide and k deep, whose top is h over the floor. form: 0 stubs, 1 a heap, 2 two great ones, 3 a close crowd with a gap, 4 a heap that has run far down
export function votives(c, S, X, F, w, h, k, form, { drop = min(h, 2.3) } = {}) {
  const { R } = X, { yaw, n } = ledge(S, F, w, h, k), side = R() < 0.5 ? -1 : 1, put = (u, v, r, l, o) => X.candle(...F.world([u, h, v]), r, l, o), over = (u, wide, long, m) => { const [a, b, d] = F.world([u, h + 0.01, k / 2 - 0.03]); spillOver(X, a, b, d, n, wide, long, m); };
  if (form === 0) { for (let i = 0; i < 3; i++) put(side * w * (0.2 + 0.09 * i), R(-0.15, 0.15) * k, R(0.08, 0.13), R(0.1, 0.24), { burn: false, flow: false }); over(side * w * 0.3, w * 0.22, 0.45, { n: 2 }); return; }
  if (form === 2) { for (const [u, r, l] of [[-0.06, 0.2, R(1.25, 1.6)], [0.07, 0.15, R(0.75, 1)], [0.16, 0.09, 0.3]]) put(side * w * (0.18 + u), R(-0.1, 0.1) * k, r, l, { fire: 1.1 }); put(-side * w * 0.33, 0, 0.1, R(0.2, 0.35)); over(side * w * 0.2, w * 0.34, drop * 0.5, { n: 4 }); return; }
  if (form === 3) { for (let i = 0; i < 8; i++) put(side * w * (-0.4 + 0.052 * i + R(-0.01, 0.01)), R(-0.24, 0.24) * k, R(0.06, 0.1), R(0.3, 0.95) * (i === 4 ? 1.3 : 1)); for (const u of [0.28, 0.36]) put(side * w * u, R(-0.1, 0.1) * k, R(0.08, 0.13), R(0.2, 0.4)); over(-side * w * 0.22, w * 0.4, drop * 0.34, { n: 5 }); over(side * w * 0.31, w * 0.16, 0.3, { n: 2 }); return; }
  const u = side * w * R(0.08, 0.2), wide = w * 0.52, [a, b, d] = F.world([u, h - 0.02, -0.04 * k]), far = form === 4; heap(X, a, b, d, wide, k * 0.94, far ? 0.62 : 0.4, 0, { yaw });
  for (let i = 0; i < 9; i++) { const q = (i / 8 - 0.5) * 0.86, m = 1 - (2 * q) ** 2; put(u + q * wide + R(-0.05, 0.05), R(-0.2, 0.16) * k, R(0.07, 0.13), (far ? 0.5 : 0.34) * m + R(0.3, 0.75) + 0.5 * m * (i % 3 === 1 ? 1 : 0), { fire: 1 }); }
  over(u, wide * 0.94, far ? drop * 1.25 : drop * 0.62, { n: far ? 8 : 6, cap: far ? 1.7 : 1 }); put(-side * w * 0.38, 0, 0.09, 0.22, { burn: !far });
}
