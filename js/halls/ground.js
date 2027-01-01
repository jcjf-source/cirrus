// What a floor has besides its flags: a border of long stones, slabs over the dead, a rose, cracks, places where it has given way, dust and
// soot. All of it lies flat and quiet, so that a warning on the floor of a fight stands out (docs/BUILDING_LEVELS.md).
import { T, TAU, rng } from '../gfx.js';
import { stone } from '../terrace_parts.js';
import { lit, worn } from './floor.js';
import { own } from './stone.js';

const { sin, cos, PI, abs, max, min, hypot, round, sqrt } = Math;
const H = PI / 2, SIDES = [-1, 1];

/* ---------- painted, with nothing round them ---------- */
const clear = (w, h = w) => { const q = document.createElement('canvas'); q.width = w; q.height = h; return q.getContext('2d', { willReadFrequently: true }); };
const blob = (c, R, x, y, r, col, n = 26, rough = 0.3) => { c.fillStyle = col; c.beginPath(); const a0 = R(TAU), a1 = R(TAU); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, q = r * (1 + rough * (0.6 * sin(a * 3 + a0) + 0.4 * sin(a * 7 + a1)) + R(-0.5, 0.5) * rough); c.lineTo(x + cos(a) * q, y + sin(a) * q); } c.closePath(); c.fill(); };
const haze = (c, x, y, r, col, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.55, `rgba(${col},${a * 0.5})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); };
const painters = {
  // cracks that run out from where something struck
  crack(n) {
    const S = 1024, c = clear(S), R = rng(501 + n * 17), L = [];
    const go = (x, y, a, w, l) => { const P = [[x, y]]; for (let d = 0; d < l; ) { const s = R(14, 34); a += R(-0.55, 0.55); x += cos(a) * s; y += sin(a) * s; d += s; if (hypot(x - S / 2, y - S / 2) > S * 0.47) break; P.push([x, y]); if (w > 1.6 && R() < 0.2) go(x, y, a + (R() < 0.5 ? -1 : 1) * R(0.5, 1.2), w * R(0.45, 0.7), l * R(0.25, 0.5)); } L.push([P, w]); };
    const m = n % 2 ? 2 : 5, a0 = R(TAU); for (let i = 0; i < m; i++) go(S / 2, S / 2, a0 + (i / m) * TAU + R(-0.4, 0.4), R(4, 7), S * R(0.3, 0.5));
    for (const [dx, dy, col, k] of [[2.5, 3, 'rgba(206,190,162,.34)', 1], [0, 0, 'rgba(14,11,10,.9)', 1]]) { c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; for (const [P, w] of L) for (let i = 1; i < P.length; i++) { c.lineWidth = max(0.8, w * k * (1 - i / P.length) * (0.7 + 0.6 * abs(sin(i * 2.3)))); c.beginPath(); c.moveTo(P[i - 1][0] + dx, P[i - 1][1] + dy); c.lineTo(P[i][0] + dx, P[i][1] + dy); c.stroke(); } }
    if (n % 2 === 0) for (let i = 0; i < 9; i++) { const a = R(TAU), d = R(0, 44); blob(c, R, S / 2 + cos(a) * d, S / 2 + sin(a) * d, R(5, 16), `rgba(18,14,12,${R(0.4, 0.8)})`, 7, 0.5); }
    return [c, 1.4];
  },
  // the flags have gone and the bed of mortar and earth shows
  pit(n) {
    const S = 1024, c = clear(S), R = rng(733 + n * 29), C = S / 2, steps = []; for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU, q = S * R(0.3, 0.45); steps.push([C + cos(a) * q, C + sin(a) * q * 0.82]); }
    const P = steps.flatMap(([x, y], i) => { const [u, v] = steps[(i + 1) % steps.length]; return i % 2 ? [[x, y]] : [[x, y], [u, y + (v - y) * 0.2]]; }), path = (k) => { c.beginPath(); P.forEach(([x, y]) => c.lineTo(C + (x - C) * k, C + (y - C) * k)); c.closePath(); };
    c.fillStyle = 'rgba(208,192,164,.4)'; c.save(); c.translate(4, 6); path(1); c.fill(); c.restore(); c.fillStyle = '#2a241f'; path(1); c.fill(); c.save(); path(0.985); c.clip(); c.fillStyle = '#4a4138'; c.save(); c.translate(-10, -16); path(0.97); c.fill(); c.restore();
    for (let i = 0; i < 900; i++) blob(c, R, R(S), R(S), R(2, 13), R() < 0.4 ? `rgba(24,19,16,${R(0.15, 0.4)})` : `rgba(${R(84, 128) | 0},${R(76, 116) | 0},${R(66, 100) | 0},${R(0.3, 0.85)})`, 7, 0.5);
    for (let i = 0; i < 60; i++) { const x = R(S), y = R(S), r = R(18, 62); blob(c, R, x + 4, y + 6, r, 'rgba(10,8,7,.7)', 6, 0.35); blob(c, R, x, y, r, `rgb(${R(78, 108) | 0},${R(72, 100) | 0},${R(64, 90) | 0})`, 6, 0.35); } c.restore(); return [c, 2.6];
  },
  soot(n) { const S = 512, c = clear(S), R = rng(811 + n * 13); for (let i = 0; i < 46; i++) { const a = R(TAU), d = R(0, 190), r = R(18, 62); haze(c, S / 2 + cos(a) * d, S / 2 + sin(a) * d * (0.4 + 0.5 * abs(sin(a * 2 + n))), r, '14,11,10', R(0.05, 0.13)); } for (let i = 0; i < 700; i++) { const a = R(TAU), d = 230 * sqrt(R()); c.fillStyle = `rgba(10,8,8,${R(0.08, 0.3)})`; c.fillRect(S / 2 + cos(a) * d, S / 2 + sin(a) * d, R(1, 3), R(1, 3)); } return [c, 0.2]; },
  dust(n) { const S = 512, c = clear(S), R = rng(907 + n * 19); for (let i = 0; i < 34; i++) { const a = R(TAU), d = R(0, 185), r = R(16, 56); haze(c, S / 2 + cos(a) * d, S / 2 + sin(a) * d * 0.7, r, '160,148,132', R(0.02, 0.06)); } for (let i = 0; i < 1500; i++) { const a = R(TAU), d = 236 * R() ** 0.7, v = R(110, 190) | 0; c.fillStyle = `rgba(${v},${v * 0.94 | 0},${v * 0.86 | 0},${R(0.12, 0.45)})`; c.fillRect(S / 2 + cos(a) * d, S / 2 + sin(a) * d, R(1, 3), R(1, 3)); } return [c, 1.0]; },
  // chips of stone, seen from above
  grit(n) { const S = 512, c = clear(S), R = rng(977 + n * 23); for (let i = 0; i < 130; i++) { const a = R(TAU), d = 220 * R() ** 0.8, x = S / 2 + cos(a) * d, y = S / 2 + sin(a) * d, r = R(2, 13) * (1.2 - d / 260), v = R(84, 150) | 0; if (r < 1) continue; blob(c, R, x + r * 0.3, y + r * 0.45, r * 1.1, 'rgba(8,6,6,.7)', 6, 0.4); blob(c, R, x, y, r, `rgb(${v},${v * 0.95 | 0},${v * 0.88 | 0})`, 6, 0.4); blob(c, R, x - r * 0.2, y - r * 0.25, r * 0.5, 'rgba(222,208,182,.3)', 5, 0.4); } return [c, 2.2]; },
  // drops of wax round a place where many have stood
  drops(n) { const S = 512, c = clear(S), R = rng(1051 + n * 11); for (let i = 0; i < 170; i++) { const a = R(TAU), d = 235 * R() ** 0.75, x = S / 2 + cos(a) * d, y = S / 2 + sin(a) * d, r = R() < 0.15 ? R(7, 15) : R(1.5, 6); blob(c, R, x + 1.5, y + 2, r, 'rgba(12,9,7,.5)', 12, 0.12); blob(c, R, x, y, r, `rgba(${R(138, 166) | 0},${R(120, 144) | 0},${R(94, 114) | 0},.8)`, 12, 0.12); blob(c, R, x - r * 0.25, y - r * 0.3, r * 0.4, 'rgba(206,190,160,.35)', 8, 0.2); } return [c, 1.6]; },
  // a slab over somebody: twice as long as it is wide. What was cut into it is worn almost away
  ledger(n) {
    const W = 512, L = 1024, c = clear(W, L), R = rng(1201 + n * 41), v = [128, 119, 134, 123][n % 4], E = []; const jag = (x0, y0, x1, y1) => { for (let i = 0; i < 14; i++) E.push([x0 + ((x1 - x0) * i) / 14 + R(-2, 2), y0 + ((y1 - y0) * i) / 14 + R(-2, 2)]); };
    jag(8, 8, W - 8, 8); jag(W - 8, 8, W - 8, L - 8); jag(W - 8, L - 8, 8, L - 8); jag(8, L - 8, 8, 8); c.fillStyle = `rgb(${v},${v * 0.96 | 0},${v * 0.93 | 0})`; c.beginPath(); E.forEach((p) => c.lineTo(...p)); c.closePath(); c.fill(); worn(c, E, R, 230, 0.6);
    const cut = (f, w = 6) => { for (const [d, col] of [[2.5, 'rgba(204,190,164,.3)'], [0, 'rgba(20,16,15,.62)']]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.save(); c.translate(d, d); f(); c.restore(); } }, line = (...P) => { c.beginPath(); P.forEach((p) => c.lineTo(...p)); c.stroke(); }, X = W / 2;
    cut(() => { c.strokeRect(38, 38, W - 76, L - 76); c.strokeRect(66, 66, W - 132, L - 132); }, 4);
    // round the edge, in letters nobody can read any more
    cut(() => { for (let y = 84; y < L - 84; y += R(12, 24)) for (const x of [46, W - 60]) if (R() < 0.75) c.fillRect(x, y, 13, R(4, 9)); for (let x = 84; x < W - 84; x += R(12, 24)) for (const y of [46, L - 60]) if (R() < 0.75) c.fillRect(x, y, R(4, 9), 13); }, 1);
    if (n % 4 === 0) cut(() => { c.beginPath(); c.arc(X, 250, 46, 0, TAU); c.stroke(); line([X - 24, 292], [X - 108, 360], [X - 118, 560], [X - 84, 880], [X + 84, 880], [X + 118, 560], [X + 108, 360], [X + 24, 292]); line([X - 104, 380], [X - 26, 520], [X, 440], [X + 26, 520], [X + 104, 380]); for (const q of [-50, -16, 16, 50]) line([X + q * 0.8, 560], [X + q * 1.3, 870]); c.beginPath(); c.moveTo(X - 140, 330); c.quadraticCurveTo(X - 130, 130, X, 96); c.quadraticCurveTo(X + 130, 130, X + 140, 330); c.stroke(); });
    if (n % 4 === 1) cut(() => { line([X, 130], [X, 880]); line([X - 110, 300], [X + 110, 300]); c.beginPath(); c.arc(X, 300, 74, 0, TAU); c.stroke(); for (const s of SIDES) { line([X, 880], [X + s * 70, 900]); c.beginPath(); c.arc(X + s * 36, 640, 36, 0, TAU); c.stroke(); } }, 9);
    if (n % 4 === 2) cut(() => { for (let r = 0; r < 15; r++) { let x = 100; while (x < W - 110) { const w = R(16, 60); if (R() < 0.86) c.fillRect(x, 150 + r * 48, min(w, W - 100 - x), 9); x += w + 14; } } }, 2);
    if (n % 4 === 3) cut(() => { c.strokeRect(X - 46, 380, 92, 440); c.beginPath(); c.moveTo(X, 372); c.bezierCurveTo(X - 62, 300, X - 12, 260, X, 180); c.bezierCurveTo(X + 12, 260, X + 62, 300, X, 372); c.stroke(); for (let i = -4; i <= 4; i++) if (i) line([X + i * 30, 330 - 30 * cos(i * 0.4)], [X + i * 40, 230 - 90 * cos(i * 0.4)]); c.beginPath(); c.ellipse(X, 830, 120, 28, 0, 0, TAU); c.stroke(); });
    c.save(); c.beginPath(); E.forEach((p) => c.lineTo(...p)); c.closePath(); c.clip(); for (let i = 0; i < 16; i++) haze(c, R(W), R(L), R(50, 190), R() < 0.6 ? '18,14,13' : '170,156,134', R(0.06, 0.2)); if (n % 3 === 0) { c.strokeStyle = 'rgba(12,9,8,.85)'; c.lineWidth = 5; c.beginPath(); let y = R(500, 700); for (let x = 0; x <= W; x += 40) c.lineTo(x, (y += R(-26, 26))); c.stroke(); } c.restore(); return [c, 2.2];
  },
  // rings of stone round a flame: the badge of the house
  rose() {
    const S = 2048, c = clear(S), R = rng(1409), C = S / 2, tone = (k) => { const v = (122 * k) | 0; return `rgb(${v},${v * 0.95 | 0},${v * 0.89 | 0})`; };
    const ringOf = (r0, r1, n, k, turn = 0) => { for (let i = 0; i < n; i++) { const a = turn + (i / n) * TAU + 0.006, b = turn + ((i + 1) / n) * TAU - 0.006, E = []; for (let q = 0; q <= 8; q++) { const t = a + ((b - a) * q) / 8, r = r1 - 4 + R(-1.5, 1.5); E.push([C + cos(t) * r, C + sin(t) * r]); } for (let q = 8; q >= 0; q--) { const t = a + ((b - a) * q) / 8, r = r0 + 4 + R(-1.5, 1.5); E.push([C + cos(t) * r, C + sin(t) * r]); } c.fillStyle = tone(k * R(0.9, 1.1)); c.beginPath(); E.forEach((p) => c.lineTo(...p)); c.closePath(); c.fill(); worn(c, E, R, 150, 0.25); } };
    c.fillStyle = '#1d1815'; c.beginPath(); c.arc(C, C, S * 0.492, 0, TAU); c.fill(); ringOf(880, 1002, 40, 0.92); ringOf(836, 876, 48, 0.62, 0.03); ringOf(560, 832, 16, 1.0, 0.1); ringOf(520, 556, 32, 0.62); ringOf(210, 516, 12, 0.9, 0.13); ringOf(170, 206, 16, 0.62); ringOf(0, 166, 6, 1.02);
    const gold = (f, w) => { for (const [d, col, k] of [[3, 'rgba(12,9,7,.7)', w + 6], [0, '#6d5632', w], [-1.5, 'rgba(196,164,104,.5)', w * 0.3]]) { c.strokeStyle = col; c.lineWidth = k; c.lineCap = 'round'; c.save(); c.translate(d, d); f(); c.restore(); } };
    gold(() => { for (const r of [1004, 878, 834, 558, 518, 208, 168]) { c.beginPath(); c.arc(C, C, r, 0, TAU); c.stroke(); } }, 6);
    gold(() => { for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, u = (r, t) => [C + cos(a + t) * r, C + sin(a + t) * r]; c.beginPath(); c.moveTo(...u(570, 0)); c.bezierCurveTo(...u(680, -0.19), ...u(740, -0.06), ...u(822, 0)); c.bezierCurveTo(...u(740, 0.06), ...u(680, 0.19), ...u(570, 0)); c.stroke(); } for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; c.beginPath(); c.arc(C + cos(a) * 362, C + sin(a) * 362, 138, a - 1.9, a + 1.9); c.stroke(); } c.beginPath(); c.moveTo(C, C + 110); c.bezierCurveTo(C - 110, C + 20, C - 20, C - 30, C, C - 128); c.bezierCurveTo(C + 20, C - 30, C + 110, C + 20, C, C + 110); c.stroke(); }, 8);
    for (let i = 0; i < 70; i++) { const a = R(TAU), d = S * 0.46 * sqrt(R()); c.save(); c.beginPath(); c.arc(C, C, S * 0.49, 0, TAU); c.clip(); haze(c, C + cos(a) * d, C + sin(a) * d, R(60, 260), R() < 0.7 ? '16,12,11' : '176,160,134', R(0.05, 0.16)); c.restore(); } return [c, 2];
  },
};
const made = {};
function sheet(kind, n) {
  return (made[kind + n] ??= (() => { const [c, bump] = painters[kind](n), m = own(lit(stone(c, bump, true), 'hall rings')); m.roughness = kind === 'drops' ? 0.35 : 0.82; m.polygonOffsetFactor = -1.5; if (kind === 'ledger' || kind === 'rose') m.color.setRGB(0.96, 0.92, 0.88); return m; })());
}
const KINDS = { crack: 4, pit: 4, soot: 2, dust: 2, grit: 2, drops: 2, ledger: 4, rose: 1 }, ORDER = ['pit', 'rose', 'ledger', 'soot', 'dust', 'crack', 'grit', 'drops'];

// c.mark: one of them on the floor. size is its width in metres
export function marks(c) {
  const L = {}, R = rng(3301);
  c.mark = (kind, x, z, size, { yaw = R(TAU), y = c.base, n = (R(KINDS[kind])) | 0 } = {}) => { if (c.w.fit) return; (L[kind + n] ??= { kind, n, at: [] }).at.push([x, z, size, yaw, y]); };
  return () => { const M = new T.Matrix4(), Q = new T.Quaternion(), up = new T.Vector3(0, 1, 0); for (const { kind, n, at } of Object.values(L)) { const m = new T.InstancedMesh(new T.PlaneGeometry(1, kind === 'ledger' ? 2 : 1).rotateX(-H), sheet(kind, n), at.length), o = ORDER.indexOf(kind); at.forEach(([x, z, s, a, y], i) => m.setMatrixAt(i, M.compose(new T.Vector3(x, y + 0.006 + o * 0.003 + (i % 9) * 0.0003, z), Q.setFromAxisAngle(up, a), new T.Vector3(s, 1, s)))); m.renderOrder = -20 + o; m.receiveShadow = true; m.name = 'marks'; c.w.g.add(m); } };
}

/* ---------- laid in stone ---------- */
// A border inside an edge: a row of long stones, and a dark narrow one that parts it from the flags
export function border(S, e, { y = e.y, w = 1.05, from = 0.1, tone = 0.6, line = true } = {}) {
  const row = (v, d, k, piece, up) => { const [a, b] = S.span(e, -v), L = b - a; if (L < 0.6) return; let u = a; while (u < b - 0.05) { let l = piece * S.R(0.7, 1.35); if (b - u - l < piece * 0.6) l = b - u; const [x, z] = e.at(u + l / 2, -(v - d / 2)); S.block(x, y - 0.05 + up + S.R(-0.006, 0.006), z, l - 0.02, 0.12, d - 0.02, e.yaw, k * S.R(0.86, 1.12), { b: 0.02, jit: 0.1 }); u += l; } };
  S.part('paving', () => { row(from + w, w, tone, 1.9, 0.012); if (line) row(from + w + 0.2, 0.2, tone * 0.5, 2.4, 0.004); });
}
// A way of great slabs through a room, three to a row
export function runner(S, [x0, z0], [x1, z1], w, y, { tone = 0.66, line = true, skip = () => false } = {}) {
  const L = hypot(x1 - x0, z1 - z0), d = [(x1 - x0) / L, (z1 - z0) / L], yaw = Math.atan2(d[0], d[1]), at = (t, u) => [x0 + d[0] * t + d[1] * u, z0 + d[1] * t - d[0] * u];
  // pale kerbs on both sides, a dark band inside them, and down the middle broad stones and lozenges by turns
  const put = (t, u, wide, long, k, turn = 0, up = 0) => { const [x, z] = at(t, u); if (!skip(x, z)) S.block(x, y - 0.052 + up + S.R(-0.006, 0.006), z, wide - 0.025, 0.12, long - 0.025, yaw + turn, tone * k * S.R(0.88, 1.1), { b: 0.02, jit: 0.1 }); };
  S.part('paving', () => { const n = Math.max(1, round(L / 1.9)), l = L / n, kerb = Math.min(0.62, w * 0.16), dark = kerb * 0.55, mid = w - 2 * (kerb + dark); for (let i = 0; i < n; i++) { const t = (i + 0.5) * l; for (const s of SIDES) { for (const e of [-0.25, 0.25]) put(t + e * l, s * (w / 2 - kerb / 2), kerb, l / 2, 1.32); put(t, s * (w / 2 - kerb - dark / 2), dark, l, 0.5); if (line) put(t, s * (w / 2 + 0.13), 0.22, l, 0.5); }
    if (i % 2) for (const s of SIDES) put(t, (s * mid) / 4, mid / 2, l, 0.96); else { put(t, 0, mid, l, 0.62); const q = Math.min(mid, l) * 0.66; put(t, 0, q, q, 1.3, Math.PI / 4, 0.012); } } });
}
// flags that have come up round a hole in the floor, and stones that lie in it
export function hole(c, S, x, z, r, y, { tone = 0.62 } = {}) {
  c.mark('pit', x, z, r * 2.5, { y }); c.mark('crack', x + r * 0.6, z - r * 0.5, r * 3.2, { y }); c.mark('grit', x - r, z + r * 0.5, r * 2, { y });
  S.part('paving', () => { for (let i = 0, n = round(5 + r * 3); i < n; i++) { const a = (i / n) * TAU + S.R(-0.2, 0.2), q = r * S.R(0.95, 1.25); S.block(x + cos(a) * q, y + 0.05, z + sin(a) * q * 0.85, S.R(0.7, 1.3), 0.17, S.R(0.6, 1.0), S.R(TAU), tone * S.R(0.85, 1.1), { roll: S.R(-0.13, 0.13), pitch: S.R(-0.13, 0.13), b: 0.04 }); } });
}
// Age, spread over a whole room: `each` square metres for one crack, one patch of soot and one of dust. keep: [x, z, r] that stay as they are
export function age(c, p, { each = 60, y = p.y, much = 1, pits = 0, S, keep = [] } = {}) {
  const X = p.outline.map((q) => q[0]), Z = p.outline.map((q) => q[1]), R = rng(round(abs(p.x * 7 + p.z * 13)) + 5), x0 = min(...X), x1 = max(...X), z0 = min(...Z), z1 = max(...Z), n = round(((x1 - x0) * (z1 - z0)) / each);
  const put = (f, m, edge = 0) => { for (let i = 0, t = 0; i < m && t < m * 8; t++) { const x = R(x0, x1), z = R(z0, z1); if (c.lay.shapeOf(x, z) !== p || keep.some((k) => hypot(k[0] - x, k[1] - z) < k[2])) continue; if (edge && [[edge, 0], [-edge, 0], [0, edge], [0, -edge]].some(([a, b]) => c.lay.shapeOf(x + a, z + b) !== p)) continue; f(x, z); i++; } };
  put((x, z) => c.mark('soot', x, z, R(5, 11) * much, { y }), n); put((x, z) => c.mark('dust', x, z, R(4, 10) * much, { y }), n); put((x, z) => c.mark('crack', x, z, R(3.5, 7.5) * much, { y }), round(n * 0.8), 2); put((x, z) => c.mark('grit', x, z, R(1.4, 3.4), { y }), n);
  if (pits) put((x, z) => hole(c, S, x, z, R(0.9, 1.7), y), pits, 3);
}

