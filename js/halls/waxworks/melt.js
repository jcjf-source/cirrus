// Wax where it was left to run: no two places alike. A ledge may be empty but for a few stubs, carry one great heap to one side, or two tall candles
// and nothing else; and down some of the piers it has come all the way, one body of it, from the capital to the flags.
import { bank as heap } from '../wax.js';
const { sin, cos, PI, min, max, abs, round } = Math, TAU = PI * 2;
export const OLD = 2.3; // heat above 2: thick old wax, amber in its hollows and cream where it swells (waxen, ../wax.js)

// a few long ones close together, short ones beside them, and then nothing: [where, how long, how thick]
export function drips(R, w, long, n = 5) {
  const at = R(-0.24, 0.24) * w, L = []; for (let i = 0; i < n; i++) { const near = i < 2 || R() < 0.5; L.push([near ? at + R(-0.16, 0.16) * w : R(-0.44, 0.44) * w, long * (i === 0 ? R(0.8, 1) : near ? R(0.3, 0.72) : R(0.08, 0.26)), i === 0 ? R(0.1, 0.15) : R(0.045, 0.095)]); } return L;
}
// a drop of wax over an edge, warm and thick
export const spillOver = (X, x, y, z, n, w, long, more = {}) => X.run(x, y, z, n, w, drips(X.R, w, long, more.n ?? 5), { join: 0.48, deep: 0.5, out: 0.13, h: OLD, wide: 0.2, cap: 1.1, ...more });

// One body of wax down a round shaft. (x, z): its middle, r: how thick it is, y0 - y1: from the floor to where the wax begins, a: which way it faces, half:
// how far round it reaches, foot: how far it has run out below
export function cascade(X, x, z, r, y0, y1, a, { half = 1.25, foot = 0.7, short = 0.35, thick = 0.16, lip = 0.3 } = {}) {
  const R = X.R, H = y1 - y0, s0 = R(TAU), s1 = R(TAU), s2 = R(TAU), mid = R(-0.25, 0.25);
  const long = (s) => { const near = 1 - min(1, abs(s - mid) / 0.62), tongue = 0.5 + 0.5 * sin(s * 9 + s0) * sin(s * 5.3 + s1); return min(1.3, short + 1.5 * near + 0.42 * tongue); }; // which of its streams have reached the floor
  X.grid(44, 42, (t, u) => {
    const s = u * 2 - 1, d = a + half * s + 0.05 * sin(t * 7 + s0), L = long(s), side = (1 - s ** 6), k = 1 - t, low = max(0, 1 - (k * H) / (0.5 + foot)), high = max(0, 1 - (t * H) / 0.8);
    const wr = s + 0.1 * sin(s * 7 + s1) + 0.05 * sin(t * 6 + s2), q = wr * 7.4 + 0.8 * sin(wr * 4 + s0) + 0.3 * sin(t * 11 + s2), rope = (0.5 + 0.5 * sin(q * 2)) ** 1.4 * (0.55 + 0.45 * sin(wr * 5.7 + s1) ** 2), bead = (0.5 + 0.5 * sin(t * H * 2.1 + 4 * sin(wr * 5 + s2))) * (0.5 + 0.5 * sin(t * H * 0.9 + wr * 9)), end = min(1, max(-1.4, (L - t) * H / 0.5));
    let T = (thick * (0.3 + 1.5 * rope) + 0.16 * bead) * side; T = L >= 1 ? T : T * max(0, end) - 0.2 * max(0, -end); T += lip * high ** 1.5 * side; if (L >= 0.98) T += foot * low ** 2.2 * (0.72 + 0.28 * sin(s * 11 + s0)) * side;
    if (!lip) T -= 0.5 * max(0, 1 - (t * H) / (0.5 + 1.3 * (0.5 + 0.5 * sin(s * 7 + s2)))); // it begins in tongues on the bare shaft
    T -= 0.14 * (1 - side); return [x + sin(d) * (r + T), y0 + k * H + 0.02, z + cos(d) * (r + T), 1.98 + 0.5 * rope * side + 0.22 * high + 0.24 * bead + 0.12 * low];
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
