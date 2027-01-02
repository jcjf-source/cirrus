// What the archive behind the veil keeps: bays of shelves with books, scrolls, jars and lamps that nobody gave a number, the racks that lamps
// hang from, and the great lantern of bronze. Sizes are those of its props sheet.
import { T, TAU } from '../../gfx.js';
import { arch } from '../gothic.js';
import { matte, soot, woods } from '../waxworks/forge.js';
import { blaze } from '../waxworks/molten.js';
import { cluster, drip, glow, shelfOf, taper } from '../vigil/candles.js';
import { SIDES, line } from '../vigil/masonry.js';
import { brass, bronze, iron, old, turned } from '../vigil/props.js';
import { chain } from '../processional/engines.js';
import { uplight } from '../trodden.js';

const { sin, cos, PI, max, min, round, floor } = Math, H = PI / 2;
const board = [0.115, 0.072, 0.045], dark = [0.05, 0.036, 0.026], sheet = [0.5, 0.41, 0.28], page = [0.36, 0.29, 0.19]; for (const m of [board, dark, sheet, page]) woods.add(m);
const COVERS = [[0.2, 0.06, 0.032], [0.15, 0.05, 0.03], [0.23, 0.125, 0.06], [0.075, 0.082, 0.056], [0.1, 0.066, 0.046], [0.055, 0.066, 0.1], [0.25, 0.085, 0.045]]; for (const m of COVERS) woods.add(m);
// what stands behind a great light is seen against it, and is nearly black
const DIM = COVERS.map((m) => m.map((v) => v * 0.34)), SHEETS = [[0.37, 0.29, 0.19], [0.29, 0.22, 0.14], [0.43, 0.34, 0.23]], DIMMED = SHEETS.map((m) => m.map((v) => v * 0.34)); for (const m of [...DIM, ...SHEETS, ...DIMMED]) woods.add(m);
// where a lamp burns among them they are seen in its light
const warm = (L, k) => L.map((m) => [m[0] * 1.95 * k + 0.07, m[1] * 2.1 * k + 0.05, m[2] * 1.45 * k + 0.015]), LIT = warm(COVERS, 1), SHEETS_LIT = warm(SHEETS, 0.72), boardLit = [0.33, 0.21, 0.105], darkLit = [0.17, 0.1, 0.046]; for (const m of [...LIT, ...SHEETS_LIT, boardLit, darkLit]) woods.add(m);
const JARS = [[0.4, 0.33, 0.22], [0.2, 0.17, 0.13], [0.3, 0.19, 0.11], [0.24, 0.25, 0.21], [0.5, 0.43, 0.32]]; for (const m of JARS) matte.add(m);
const unit = new T.BoxGeometry(1, 1, 1); let shapes;
// a box of which only these sides are made: what stands on a shelf shows neither its back nor its foot. 0 right, 1 left, 2 top, 4 front
const sides = (L) => { const g = unit, o = new T.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const a = g.attributes[k], s = a.itemSize; o.setAttribute(k, new T.Float32BufferAttribute(L.flatMap((i) => [...a.array.slice(i * 4 * s, (i * 4 + 4) * s)]), s)); } o.setIndex(L.flatMap((_, j) => [0, 2, 1, 2, 3, 1].map((v) => v + j * 4))); return o; };
const BOOK = sides([0, 1, 2, 4]), BAND = sides([4]);
const SHAPES = () => (shapes ??= [
  turned([[0, 0], [0.3, 0], [0.34, 0.08], [0.34, 0.6], [0.2, 0.74], [0.18, 0.86], [0.24, 0.88], [0.24, 1], [0, 1]], 7),
  turned([[0, 0], [0.2, 0], [0.4, 0.26], [0.36, 0.5], [0.14, 0.7], [0.12, 0.9], [0.2, 1], [0, 1]], 7),
  turned([[0, 0], [0.24, 0], [0.24, 0.94], [0.26, 0.95], [0.26, 1], [0, 1]], 7),
]);
const LAMP = [[0, 0], [0.3, 0.02], [0.32, 0.1], [0.22, 0.14], [0.25, 0.62], [0.36, 0.66], [0.3, 0.74], [0.12, 0.88], [0.1, 0.96], [0, 1]];
// a lamp that is out. (0, 0, 0): its foot
let cold; export function lamp(F, p, h, turn = 0) { F.put((cold ??= turned(LAMP, 6)).clone().scale(h * 0.72, h, h * 0.72), p, bronze, turn); for (let i = 0; i < 6; i++) { const a = turn + ((i + 0.5) / 6) * TAU; F.put(unit.clone().scale(h * 0.15, h * 0.4, 0.01), [p[0] + sin(a) * h * 0.151, p[1] + h * 0.38, p[2] + cos(a) * h * 0.151], soot, a); } F.ring([p[0], p[1] + h * 1.05, p[2]], h * 0.08, h * 0.018, iron, [0, turn, 0], 10, 4); }

// what stands on one board, u0 to u1. big: how large its books are, for what is only seen from afar
function row(q, F, u0, u1, y, room, deep, kind, big, dim = false) {
  const R = q.S.R, lit_ = dim === 'lit', covers = lit_ ? LIT : dim ? DIM : COVERS, tones = lit_ ? SHEETS_LIT : dim ? DIMMED : SHEETS; let u = u0; const box = (p, w, h, d, m, r = 0, g = BOOK) => F.put(g.clone().scale(w, h, d), p, m, r);
  while (u < u1 - 0.18) {
    if (R() < 0.1) u += R(0.2, 0.6); if (u > u1 - 0.18) break; // somebody has taken something down here
    const t = R(), jar = kind === 'jars' ? 0.62 : kind === 'lamps' ? 0.3 : 0.06, roll = kind === 'jars' ? 0.08 : 0.2;
    if (t < jar) { const n = 2 + floor(R(4)); for (let i = 0; i < n && u < u1 - 0.3; i++) { const h = room * R(0.36, 0.72), w = min(0.42, h * R(0.5, 0.8)) * big ** 0.5, lit = kind === 'lamps' && R() < 0.5; if (lit) lamp(F, [u + 0.2, y, R(-0.05, 0.08)], min(0.72, room * 0.72), R(1)); else F.put(SHAPES()[floor(R(3))].clone().scale(w, h, w), [u + w * 0.42, y, R(-0.06, 0.08) * deep], (dim && !lit_ ? DIM : JARS)[floor(R(5))]); u += (lit ? 0.44 : w * 0.84) + R(0.02, 0.1); } u += R(0.02, 0.16); }
    else if (t < jar + roll) { // scrolls lie as they were thrown in: a few side by side with one on top, or two along the board, or some on end in a corner
      const how = R(), roll_ = (a, b, r) => { const m = tones[floor(R(3))], d = a.map((v, i) => (b[i] - v) * 0.006); F.rod(a, b, r, m, 6); if (how < 0.62) F.put(new T.CircleGeometry(r * 0.58, 6), b.map((v, i) => v + d[i]), page); };
      if (how < 0.62) { const m = 1 + floor(R(4)), at = []; for (let i = 0; i < m; i++) { const r = R(0.06, 0.105) * big, l = deep * R(0.3, 0.5), a = R(-0.13, 0.13), v = R(-0.05, 0.1); if (u + r * 2 > u1) break; at.push([u + r, r]); roll_([u + r - a * l, y + r, v - l], [u + r + a * l, y + r, v + l], r); u += r * 2 + (R() < 0.3 ? R(0.05, 0.2) : 0.01); } if (at.length > 1 && R() < 0.7) { const i = floor(R(at.length - 1)), [a, r] = at[i], b = at[i + 1][0], o = R(0.06, 0.085) * big; if (b - a < 0.3 * big) roll_([(a + b) / 2, y + r + o * 1.55, -deep * 0.3], [(a + b) / 2 + R(-0.08, 0.08), y + r + o * 1.55, deep * R(0.3, 0.46)], o); } u += 0.06; }
      else if (how < 0.84) { const l = min(R(0.6, 0.95) * big ** 0.5, u1 - u); if (l > 0.4) { for (const [v, h, k] of [[0.12, 1, 1], [-0.08, 1, 0.9], [0.03, 2.7, 0.72]].slice(0, 1 + floor(R(3)))) { const r = 0.085 * big, a = R(-0.05, 0.05); roll_([u + l * (1 - k) * 0.5, y + r * h, v - a], [u + l * (1 + k) * 0.5, y + r * h, v + a], r); } } u += l + 0.06; }
      else { for (let i = 0, m = 2 + floor(R(3)); i < m && u < u1 - 0.25; i++) { const r = R(0.055, 0.08) * big, h = room * R(0.45, 0.78), a = R(0.06, 0.2); roll_([u + r + a, y + 0.01, R(0, 0.1)], [u + r, y + h, R(-0.15, 0)], r); u += r * 2 + 0.03; } u += 0.2; }
    }
    else if (t < 0.93) { const n = 3 + floor(R(7) / big), c = covers[floor(R(7))], slack = R() < 0.55 ? 1 + floor(R(3)) : 0, tall = room * R(0.56, 0.84); for (let i = 0; i < n && u < u1 - 0.1; i++) { const w = min(R(0.07, 0.15) * big, u1 - u), h = tall * R(0.86, 1.06), lean = i >= n - slack ? 0.09 * (i - n + slack + 1) + R(0.04, 0.1) : 0, d = deep * R(0.7, 0.86), X = u + w / 2 + (lean ? h * 0.5 * sin(lean) : 0), m = R() < 0.6 ? c : covers[floor(R(7))]; if (lean && X + w > u1) break; box([X, y + h / 2 - (lean ? 0.004 : 0), 0], w - 0.008, h, d, m, [0, 0, lean]); if (big < 1.3 && w > 0.09) for (const s of [0.2, 0.78]) box([X - lean * (0.5 - s) * h, y + h * s, d / 2 + 0.004], w * 0.96, 0.022, 0.012, old, [0, 0, lean], BAND); u += w + (lean && i === n - 1 ? h * sin(lean) : lean ? 0.02 : 0); } u += R(0.02, 0.16); }
    else { let h = y; const w = min(0.62, u1 - u - 0.05); if (w < 0.35) break; for (let i = 0; i < 3 && h < y + room - 0.22; i++) { const s = R(0.09, 0.15); box([u + w / 2, h + s / 2, 0], w * R(0.86, 1), s, deep * 0.78, covers[floor(R(7))], [0, R(-0.08, 0.08), 0]); h += s; } u += w + 0.08; }
  }
}
// One bay of shelving, w wide and h high, against a wall or back to back with another. (x, z): the middle of its foot; yaw: the way it faces.
// Stone outside: a plinth, shafts, a pointed head to every bay, a cornice. Boards of oak in it
export function shelves(q, x, z, y, yaw, w, h, { depth = 1.65, kind = 'books', plinth = 0.86, far = false, burn = 0.5, tone = 0.5, bare = far ? 0.12 : 0.05, dim = false, full = false, inner = false, wreck } = {}) { // dim: it stands behind a light; full: its wax has run together; inner: a lamp was left burning in it; wreck: which of its parts, by number, have come down
  const { S, M, c } = q, F = M.child([x, y, z], yaw), n = [sin(yaw), cos(yaw)], t = [n[1], -n[0]], at = (u, v) => [x + t[0] * u + n[0] * v, z + t[1] * u + n[1] * v], D = depth, foot = min(plinth, h * 0.2), front = D / 2, B = (u, v, Y, W, hh, dd, k, o) => { const [a, b] = at(u, v); S.block(a, y + Y + hh / 2, b, W, hh, dd, yaw, k * S.R(0.92, 1.08), { b: 0.04, ...o }); };
  const m = max(1, round(w / (far ? 3.6 : 2.7))), b = w / m, W = b - 0.36, top = h - 0.34, up = min(W * 0.62, 1.35), spring = top - 0.28 - up;
  const part = (u) => floor((u / (w - 0.36) + 0.5) * m), gone = (u) => wreck?.includes(max(0, min(m - 1, part(u))));
  S.part('shelves', () => {
    for (let i = 0, k = max(2, round(w / 1.6)); i < k; i++) { const u = ((i + 0.5) / k - 0.5) * w; if (gone(u)) { B(u, 0, 0, w / k - 0.012, 0.16, D, tone * 0.7); B(u, -front + 0.3, top, w / k - 0.012, 0.18 + 0.2 * (i % 2), 0.6, tone); continue; } B(u, 0, 0, w / k - 0.012, foot * 0.3, D, tone * 0.84); B(u, -0.04, foot * 0.3, w / k - 0.012, foot * 0.56, D - 0.12, tone * 0.76); B(u, 0.02, foot * 0.86, w / k - 0.012, foot * 0.14, D + 0.06, tone * 1.18); B(u, 0.03, top, w / k - 0.012, 0.18, D + 0.06, tone); B(u, 0.07, top + 0.18, w / k - 0.012, 0.16, D + 0.2, tone * 1.22); }
    for (let i = 0; i <= m; i++) { const u = (i / m - 0.5) * (w - 0.36), hh = top - foot, k = far ? 2 : max(2, round(hh / 1.5)); for (let j = 0; j < k; j++) B(u, 0, foot + (hh * j) / k, 0.34, hh / k - 0.008, D - 0.08, tone * 0.92); if (!far) { const [a, e] = at(u, front - 0.02); S.add(turned([[0.13, 0], [0.13, 0.12], [0.08, 0.2], [0.075, spring - foot - 0.2], [0.12, spring - foot - 0.06], [0.13, spring - foot], [0, spring - foot]], 8), [a, y + foot, e], { tone: tone * 1.1 }); } }
    for (let i = 0; i < m; i++) { if (wreck?.includes(i)) continue; const u = ((i + 0.5) / m - 0.5) * (w - 0.36) , [a, e] = at(u, front - 0.2), A = at(u - b / 2, front - 0.2), C = at(u + b / 2, front - 0.2); void a; void e; arch(S, line(c, { x: A[0], y: A[1] }, { x: C[0], y: C[1] }, { x: n[0], y: n[1] }, y), { u: 0, y: y + foot, w: W, spring: spring - foot, q: 0.72, orders: 1, t: 0.17, back: 0.1, deep: 0.3, tone: tone * 1.12, piece: far ? 0.9 : 0.5, hood: false, v: 0.02 });
      // the head of the bay is closed with a slab behind the arch
      B(u, front - 0.42, spring + up * 0.42, W + 0.1, top - spring - up * 0.42, 0.1, tone * 0.5, { b: 0 }); }
  });
  F.box([0, (foot + top) / 2, -front + 0.1], [w - 0.2, top - foot, 0.12], dark, 0, 0); const shines = (i) => inner && (m < 2 || (i + round(Math.abs(x + z))) % 3 !== 2); // a part in three has no lamp
  if (inner) for (let i = 0; i < m; i++) if (shines(i)) F.box([((i + 0.5) / m - 0.5) * (w - 0.36), (foot + top) / 2, -front + 0.17], [b - 0.3, top - foot, 0.03], darkLit, 0, 0); const count = max(1, round((top - foot) / (far ? 1.5 : 1.02))), step = (top - foot - 0.12) / count, deep = D - 0.42;
  // here and there a board has come off its peg at one end, and what stood on it has slid down
  const down = new Map(); if (!far && !dim) for (let j = 1; j < count - 1; j++) for (let i = 0; i < m; i++) if (S.R() < 0.09 && !down.has([j - 1, i].join())) down.set([j, i].join(), S.R() < 0.5 ? -1 : 1);
  for (let j = 0; j < count; j++) for (let i = 0; i < m; i++) { const u = ((i + 0.5) / m - 0.5) * (w - 0.36), Y = foot + j * step + 0.05; if (wreck?.includes(i)) { slid(q, F, u, W, Y, j, count, deep, D); continue; } const lost = down.get([j, i].join()), low = down.get([j + 1, i].join());
    if (lost) { const a = -lost * 0.2, K = F.child([u, Y - 0.025 - W * 0.1, -0.06], [0, 0, a]); K.box([0, 0, 0], [(b - 0.3) * 0.98, 0.07, D - 0.3], board, 0, 0.012); const s = lost * W * 0.5; row(q, K, lost > 0 ? 0.1 : -s * -1 + 0.06, lost > 0 ? s - 0.06 : -0.1, 0.035, step * 0.72, deep, 'books', 1); continue; }
    F.box([u, Y - 0.025, -0.06], [b - 0.3, 0.07, D - 0.3], shines(i) ? boardLit : board, 0, far ? 0 : 0.012); if (S.R() < bare) continue; const G = F.child([0, 0, -0.08], 0); row(q, G, u - W / 2 + 0.03 + (low < 0 ? W * 0.5 : 0), u + W / 2 - 0.02 - (low > 0 ? W * 0.5 : 0), Y + 0.01, step - (j === count - 1 ? up * 0.62 : 0.1), deep, kind, far ? 1.7 : 1, shines(i) ? 'lit' : dim); }
  if (wreck) for (const i of wreck) { const u = ((i + 0.5) / m - 0.5) * (w - 0.36), p = F.world([u - W * 0.3, 0.3, front - 0.24]), o = F.world([u, 0, front + 0.6]); heap(q, F, u, W, D, min(2.6, h * 0.36)); cluster(q, p[0], p[1], p[2], { r: 0.2, n: 5, k: 0.7, light: 0, heap: 0.1 }); glow(q, o[0], y + 1.5, o[2], 1.5, 6); uplight(c.w, o[0], y, o[2], W * 2.1, h * 0.8, yaw, { power: 2.6 }); }
  // the lamps that somebody left in it: one in every second part, low, and the light they throw up the boards over them
  if (inner) { for (let i = 0; i < m; i++) { const j = 1 + ((i * 2) % max(1, count - 1)), u = ((i + 0.5) / m - 0.5) * (w - 0.36) + (i % 2 ? 0.3 : -0.35) * W * 0.5, p = F.world([u, foot + j * step + 0.05, front - 0.34]); if (!shines(i)) continue; lamp(F, [u, foot + j * step + 0.05, front - 0.34], 0.7, 0.4); c.w.wicks.push([p[0], p[1] + 0.3, p[2], 0.15]); c.w.halos.push([p[0] + n[0] * 0.1, p[1] + 0.34, p[2] + n[1] * 0.1, 1.5, 0xffa444]); }
    const [a, e] = at(0, front + 0.7); glow(q, a, y + h * 0.45, e, 1.5, 7); uplight(c.w, ...((p) => [p[0], y + foot, p[1]])(at(0, front + 0.14)), w * 1.25, h * 1.1, yaw, { power: 0.5 }); }
  if (burn) { shelfOf(q, (u, v) => at(u, front + 0.1 + v), y + h, n, w - 0.8, { v: -0.1, each: far ? 3.4 : 2.7, k: 0.95, drop: 1.5, light: 0.8, wax: burn, full }); if (!far && foot > 0.5) shelfOf(q, (u, v) => at(u, front + v), y + foot, n, w - 0.8, { v: -0.06, each: 3.6, k: 0.7, drop: 0.8, light: 0.8, wax: burn * 0.6, full }); }
}

// What is left in a part of the shelves that came down: boards that hang by one end, or none
function slid(q, F, u, W, Y, j, count, deep, D) {
  const R = q.S.R; if (j < 2) return; if (j === count - 1) { F.box([u, Y - 0.02, -0.1], [W, 0.07, D - 0.4], board, 0, 0.012); row(q, F, u - W / 2 + 0.05, u + W * 0.1, Y + 0.02, 0.8, deep, 'books', 1); return; }
  const s = j % 2 ? 1 : -1, a = s * R(0.34, 0.6), l = W * R(0.7, 0.95); F.box([u - s * (W / 2 - (cos(a) * l) / 2) , Y - (sin(Math.abs(a)) * l) / 2 + 0.05, -0.2], [l, 0.08, D - 0.55], boardLit, [R(-0.05, 0.05), 0, -a], 0.012);
}
// Books and scrolls in a slope, highest at the back: all of it lies where the shelves stood
function heap(q, F, u, W, D, h) {
  const R = q.S.R, on = (v) => h * max(0.05, 0.5 - v / D) ** 1.15; for (const [f, g] of [[1, 0.3], [0.72, 0.62], [0.42, 0.95]]) F.box([u, (h * g) / 2 - 0.05, -D / 2 + (D * f) / 2], [W * (0.8 + 0.2 * f), h * g, D * f * 0.92], board, 0, 0.1);
  for (let i = 0; i < 64; i++) { const v = R(-0.44, 0.42) * D, U = u + R(-0.48, 0.48) * W, Y = on(v) + R(0.02, 0.12); if (i % 3 === 0) { const a = R(-0.7, 0.7), l = R(0.28, 0.42), m = SHEETS_LIT[i % 9 / 3]; F.rod([U - cos(a) * l, Y + R(-0.08, 0.1), v - sin(a) * l * 0.5], [U + cos(a) * l, Y + 0.05, v + sin(a) * l * 0.5], R(0.06, 0.1), m, 7); } else F.box([U, Y, v], [R(0.4, 0.6), R(0.09, 0.16), R(0.32, 0.42)], LIT[floor(R(7))], [R(0.1, 0.75), R(6.28), R(-0.3, 0.3)], 0.012); }
}

/* ---------- lamps ---------- */
// A frame of iron like a ladder, hung level on four chains, with lamps under it that nobody lit. y: the frame; top: where the chains meet
export function lampRack(q, x, z, y, yaw, top, { L = 4.4, n = 5, lit = -1 } = {}) {
  const { M } = q, F = M.child([x, y, z], yaw), R = q.S.R; for (const s of SIDES) { F.beam([-L / 2, 0, s * 0.5], [L / 2, 0, s * 0.5], 0.13, 0.13, iron, 0.02); for (const v of SIDES) chain(q, F.world([v * (L / 2 - 0.35), 0.06, s * 0.5]), [x, min(top - 0.6, y + 3.4), z], 0.13); } for (let i = 0; i <= n; i++) F.beam([(i / n - 0.5) * L, 0, -0.56], [(i / n - 0.5) * L, 0, 0.56], 0.1, 0.09, iron, 0.015); chain(q, [x, min(top - 0.6, y + 3.4) - 0.1, z], [x, top, z], 0.26);
  for (let i = 0; i <= n; i++) for (const s of SIDES) { const h = R(0.9, 1.15), d = R(0.5, 1.5), u = (i / n - 0.5) * L, G = F.child([u, 0, s * 0.5], 0); chain(q, G.world([0, -d, 0]), G.world([0, -0.04, 0]), 0.08); lamp(G, [0, -d - h * 1.08, 0], h, R(1)); if (i * 2 + (s > 0 ? 1 : 0) === lit) { const p = G.world([0, -d - h * 0.6, 0]); q.c.w.wicks.push([...p, 0.3]); q.c.w.halos.push([...p, 2.4, 0xffb04e]); glow(q, ...p, 1.4, 8); } }
}
// A lamp somebody stood on the floor, and it still burns: a cage of six posts with horn in its sides, a roof with a smoke hole, a ring to carry it by.
// Its light is that of one candle: less than a brazier's
export function lampOnFloor(q, x, z, y, h = 1.15) {
  const k = h * 1.3, F = q.M.child([x, y + 0.01, z], x), on = (i, r, Y) => { const a = (i / 6) * TAU; return [sin(a) * r * k, Y * k, cos(a) * r * k]; }, L = (Y, prof, m, n = 6) => F.lathe([0, Y * k, 0], prof.map((v) => v.map((t) => t * k)), m, n);
  L(0, [[0, 0], [0.33, 0], [0.34, 0.05], [0.29, 0.08], [0.29, 0.13], [0, 0.13]], iron); for (let i = 0; i < 6; i++) { F.rod(on(i, 0.25, 0.12), on(i, 0.25, 0.7), 0.024 * k, brass, 6); for (const Y of [0.3, 0.62]) F.rod(on(i, 0.25, Y), on(i + 1, 0.25, Y), 0.012 * k, iron, 4); F.beam(on(i, 0.33, 0.74), on(i, 0.08, 0.98), 0.03 * k, 0.03 * k, brass, 0.004); F.lathe(on(i, 0.25, 0), [[0, 0], [0.045, 0], [0.03, 0.05], [0, 0.05]].map((v) => v.map((t) => t * k)), brass, 6); }
  L(0.68, [[0.27, 0], [0.35, 0.03], [0.35, 0.07], [0.28, 0.1], [0.09, 0.3], [0.09, 0.36], [0.14, 0.38], [0.11, 0.43], [0, 0.46]], bronze); F.ring([0, 1.22 * k, 0], 0.1 * k, 0.018 * k, iron, [0, 0.4, 0], 14, 5);
  q.S.add(new T.CylinderGeometry(k * 0.222, k * 0.222, k * 0.54, 6, 1, true), [x, y + k * 0.42, z], { r: [0, x, 0], tone: [0.98, 0.47, 0.13], glow: true, jit: 0 }); q.c.w.halos.push([x, y + 0.42 * k, z, 1.25, 0x9a6226]); glow(q, x, y + 0.5 * k, z, 1.15, 7);
}

// The great lantern: a house of bronze with eight sides on a carved foot, open arches with candles and a fire in it, and a dome of pierced leaves.
// s 1: 5.2 m high and 4.2 m wide
export function greatLantern(q, x, z, y, s = 1, { shutters = false, glow = 1 } = {}) {
  const { S, M, c } = q, N = 8, F = M.child([x, y, z], PI / N), P = (i, r, Y) => { const a = (i / N) * TAU; return [sin(a) * r * s, Y * s, cos(a) * r * s]; }, L = (Y, prof, m, n = N) => F.lathe([0, Y * s, 0], prof.map((v) => v.map((t) => t * s)), m, n, n === N ? PI / N : 0);
  const base = 1.5, side = 2 * sin(PI / N);
  L(0, [[2.1, 0], [2.1, 0.16], [1.95, 0.22], [1.95, 0.34], [1.78, 0.42], [1.78, 1.18], [1.9, 1.26], [2.02, 1.32], [2.02, 1.46], [1.84, 1.5], [0, 1.5]], bronze);
  for (let i = 0; i < N; i++) {
    const a = ((i + 0.5) / N) * TAU, w = side * 1.72 * s, G = F.child([sin(a) * 1.68 * s, 0, cos(a) * 1.68 * s], a), E = (p, d, m, r = 0, b = 0.012) => G.box(p.map((v) => v * s), d.map((v) => v * s), m, r, b * s), wide = side * 1.68;
    // a panel in the foot, a post at the corner, a pointed arch with a cusp, and a pierced band above it
    { E([0, 0.8, 0.0], [wide * 0.86, 0.62, 0.05], brass); E([0, 0.8, 0.03], [wide * 0.66, 0.44, 0.05], bronze); E([0, 0.8, 0.06], [0.26, 0.26, 0.05], old, [0, 0, PI / 4]); for (const v of SIDES) E([v * wide * 0.27, 0.8, 0.06], [0.11, 0.11, 0.04], brass, [0, 0, PI / 4]); E([0, 1.36, 0.22], [wide * 1.1, 0.05, 0.05], brass); }
    F.lathe(P(i, 1.68, base), [[0, 0], [0.17, 0], [0.17, 0.1], [0.1, 0.18], [0.09, 0.8], [0.13, 0.84], [0.09, 0.88], [0.085, 1.5], [0.17, 1.66], [0.18, 1.74], [0, 1.74]].map((v) => v.map((t) => t * s)), brass, 10);
    const half = wide / 2 - 0.1, y0 = base + 1.15; for (const v of SIDES) { let was = [v * half, y0, 0.02]; for (let j = 1; j <= 6; j++) { const t = j / 6, b = [v * half * (1 - t ** 1.7), y0 + 0.78 * sin(t * H) ** 0.9, 0.02]; G.beam(was.map((o) => o * s), b.map((o) => o * s), 0.09 * s, 0.14 * s, old, 0.01 * s); was = b; } E([v * half * 0.66, y0 + 0.62, 0], [half * 0.62, 0.3, 0.06], bronze, [0, 0, -v * 0.8]); G.ring([v * half * 0.52 * s, (y0 + 0.22) * s, 0.02 * s], 0.13 * s, 0.03 * s, brass, 0, 12, 5); } E([0, y0 + 0.92, 0], [wide, 0.2, 0.12], bronze); for (let j = 0; j < 4; j++) E([((j + 0.5) / 4 - 0.5) * wide, y0 + 0.92, 0.07], [0.12, 0.12, 0.05], brass, [0, 0, PI / 4]); void w;
    // ribs and leaves on the dome, and a pinnacle over each post
    const Y0 = base + 2.36, dome = (t) => [1.72 * cos(t * H * 0.86), Y0 + 1.12 * sin(t * H * 0.86)]; let was = P(i, ...dome(0)); for (let j = 1; j <= 7; j++) { const b = P(i, ...dome(j / 7)); F.beam(was, b, 0.1 * s, 0.09 * s, old, 0.015 * s); was = b; }
    for (let j = 0; j < 4; j++) { const [r, Yd] = dome((j + 0.7) / 5.2), K = F.child([sin(a) * r * 0.955 * s, Yd * s, cos(a) * r * 0.955 * s], [-(j + 0.7) / 5.2 * H * 0.86, a, 0, 'YXZ']), g = (0.27 - j * 0.045) * s; K.ring([0, 0, 0], g, g * 0.16, brass, 0, 16, 5); K.ring([0, 0, 0], g * 0.5, g * 0.13, old, 0, 12, 5); for (const v of SIDES) K.ring([v * g * 1.45, -g * 0.7, 0], g * 0.4, g * 0.12, old, 0, 10, 4); }
    F.lathe(P(i, 1.86, base + 2.12), [[0.1, 0], [0.13, 0.05], [0.05, 0.14], [0.09, 0.24], [0.02, 0.5], [0, 0.52]].map((v) => v.map((t) => t * s)), brass, 8);
  }
  L(base + 1.7, [[1.66, 0], [1.9, 0.06], [1.94, 0.18], [2.04, 0.24], [2.04, 0.36], [1.86, 0.42], [1.76, 0.6], [1.6, 0.6], [1.6, 0.1]], bronze); { const Y0 = base + 2.32; L(Y0, Array.from({ length: 9 }, (_, i) => [1.68 * cos((i / 8) * H * 0.86), 1.1 * sin((i / 8) * H * 0.86)]), bronze); L(Y0 + 1.0, [[0.4, 0], [0.5, 0.08], [0.42, 0.14], [0.34, 0.16], [0.34, 0.46], [0.48, 0.52], [0.46, 0.6], [0.24, 0.78], [0.1, 0.84], [0.14, 0.94], [0, 1.0]], brass, 16); F.ring([0, (Y0 + 2.12) * s, 0], 0.19 * s, 0.045 * s, old, 0, 18, 6); }
  if (shutters) for (const v of SIDES) { const G = F.child([v * 1.75 * s, (base + 0.95) * s, 0.5 * s], v * 0.9 + H); G.box([0, 0, 0], [1.05 * s, 1.7 * s, 0.07 * s], bronze, 0, 0.01); for (let j = 0; j < 9; j++) G.box([0, (-0.68 + j * 0.17) * s, 0.05 * s], [0.86 * s, 0.12 * s, 0.04 * s], brass, [0.5, 0, 0], 0); }
  // what burns in it, and the light that falls out between the posts
  const Y = y + base * s; cluster(q, x, Y, z, { r: 1.0 * s, n: round(24 * max(0.5, s)), k: 1.5 * max(0.55, s), light: 0, deep: 1 }); if (s > 0.8) { blaze(c, x, Y + 0.7, z, 0.5 * Math.sqrt(glow)); for (let i = 0; i < N; i++) { const a = ((i + 1) / N) * TAU, r = 1.9 * s, X = x + sin(a) * r, Z = z + cos(a) * r; drip(q, X, y + 1.5 * s, Z, [sin(a), cos(a)], 1.2, { drop: 0.7, near: true, deep: 0.3 }); for (let j = 0; j < 3; j++) { const b = a + (j - 1) * 0.2; taper(q, x + sin(b) * 1.72 * s, y + 1.5 * s, z + cos(b) * 1.72 * s, 0.07, S.R(0.25, 0.6), { halo: j === 1 }); } } }
  c.w.halos.push([x, Y + 0.9 * s, z, 9 * s * glow, 0xffa040]); c.w.lamps.push([x, Y + 1.0 * s, z, 3.4 * glow * max(0.5, s), y, 0xffa850, 17 * max(0.55, s)]);
}
