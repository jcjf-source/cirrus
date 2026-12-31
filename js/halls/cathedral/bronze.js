// Bronze and brass of the inner cathedral: the choir screen, the lamps of the champions, the lamp that was kept, and the altars before them.
// Sizes are those of the props sheet of the Unlit Nave.
import { bars } from '../gothic.js';
import { blaze } from '../waxworks/molten.js';
import { cluster, glow, shelfOf } from '../vigil/candles.js';
import { SIDES, line, masonry } from '../vigil/masonry.js';
import { brass, gold, iron, old, swag } from '../vigil/props.js';
import { chain, place } from '../processional/engines.js';
import { TAU } from '../../gfx.js';

const { sin, cos, PI, abs, max, min, acos, round, hypot } = Math, H = PI / 2;
const bronze = [0.3, 0.19, 0.1], dark = [0.17, 0.11, 0.062];

// a pointed arch of bars, from u0 to u1 over y
function ogive(F, u0, u1, y, up, w, d, colour = bronze, n = 8) {
  const half = (u1 - u0) / 2, mid = (u0 + u1) / 2, R = (up * up + half * half) / (2 * half), cx = R - half, end = acos(max(-1, min(1, cx / R)));
  for (const s of SIDES) { let a = [mid + s * half, y, 0]; for (let i = 1; i <= n; i++) { const t = (i / n) * end, b = [mid + s * (R * cos(t) - cx), y + R * sin(t), 0]; F.beam(a, b, w, d, colour, w * 0.2); a = b; } }
}
// four rings that meet in a fifth
function foil(F, u, y, r, k = 1) { for (let i = 0; i < 4; i++) { const a = i * H; F.ring([u + cos(a) * r * 0.46, y + sin(a) * r * 0.46, 0], r * 0.42, 0.05 * k, bronze, 0, 14, 5); } F.ring([u, y, 0], r, 0.07 * k, bronze, 0, 26, 6); F.lathe([u, y, -0.05], [[0, 0], [0.09 * k, 0.02], [0.05 * k, 0.1], [0, 0.12]], brass, 8, [H, 0, 0]); }
const shaft = (F, u, y0, y1, r) => { const h = y1 - y0; F.lathe([u, y0, 0], [[0, 0], [r * 2.1, 0], [r * 2.2, 0.08], [r * 1.2, 0.2], [r, 0.3], [r, h * 0.48], [r * 1.7, h * 0.49], [r * 1.7, h * 0.505], [r, h * 0.515], [r, h - 0.34], [r * 1.3, h - 0.3], [r * 1.3, h - 0.25], [r, h - 0.22], [r * 2, h - 0.05], [r * 2.1, h], [0, h]], bronze, 10); };

// The bronze choir screen on its foot of stone, 14 m to the finials. yaw 0: it runs along x and is seen from +z and from -z alike
export function choirScreen(q, x, z, y, yaw, count, span) {
  const { S, M, c } = q, at = place(x, z, yaw), F = M.child([x, y, z], yaw), w = span / count, deep = 1.16, foot = 1.57, spring = 5.7;
  // stone: a plinth, carved panels and a coping that the wax has run over
  S.part('screen', () => { masonry(q, x, y, z, span, 1.3, deep, yaw, 0.5, { row: 0.66, long: 1.5 }); const m = round(span / 1.7); for (let i = 0; i < m; i++) { const [a, b] = at(((i + 0.5) / m - 0.5) * span, 0); S.block(a, y + 1.44, b, span / m - 0.012, 0.28, deep + 0.26, yaw, 0.68, { b: 0.05 }); S.block(a, y + 0.13, b, span / m - 0.012, 0.26, deep + 0.3, yaw, 0.55, { b: 0.05 }); } });
  const side = (s) => line(c, { x: at(-span / 2, (s * deep) / 2)[0], y: at(-span / 2, (s * deep) / 2)[1] }, { x: at(span / 2, (s * deep) / 2)[0], y: at(span / 2, (s * deep) / 2)[1] }, { x: sin(yaw) * s, y: cos(yaw) * s }, y);
  S.part('screen', () => { for (const s of SIDES) { const e = side(s), m = round(span / 0.95), l = span / m; for (let i = 0; i < m; i++) { const u = ((i + 0.5) / m - 0.5) * span; bars(S, e, [-1, -1, -0.6, 0, 0.6, 1, 1].map((t, j) => [u + t * l * 0.38, j === 0 || j === 6 ? 0.32 : 0.78 + 0.36 * (1 - abs(t) ** 1.7)]), { y, w: 0.07, d: 0.1, v: -0.02, tone: 0.7 }); } } });
  for (let i = 0; i <= count; i++) {
    const u = w * i - span / 2; F.box([u, 6.4, 0], [0.62, 9.7, 0.72], dark, 0, 0.03); for (const s of SIDES) { F.box([u, 6.4, s * 0.38], [0.3, 9.7, 0.1], bronze, 0, 0.03); for (const v of SIDES) F.rod([u + v * 0.33, foot, s * 0.38], [u + v * 0.33, 11.2, s * 0.38], 0.07, bronze, 8); }
    for (const [Y, h, k] of [[foot + 0.14, 0.28, 1.5], [foot + 0.36, 0.14, 1.32], [spring - 0.1, 0.2, 1.4], [spring + 0.1, 0.1, 1.24], [8.6, 0.14, 1.3], [11.1, 0.28, 1.45], [11.34, 0.16, 1.7]]) F.box([u, Y, 0], [0.56 * k, h, 0.7 * k], k > 1.45 ? brass : bronze, 0, 0.03);
    F.lathe([u, 11.4, 0], [[0.4, 0], [0.4, 0.7], [0.5, 0.78], [0.44, 0.92], [0.3, 1.1], [0.07, 2.9], [0.15, 3.0], [0.05, 3.12], [0.11, 3.24], [0, 3.42]], bronze, 4, [0, PI / 4, 0]); for (let j = 0; j < 4; j++) for (const [s, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = 0.27 * (1 - j / 4.6); F.box([u + s * k, 12.75 + j * 0.38, v * k], [0.12, 0.1, 0.12], bronze, PI / 4, 0.03); }
    if (i === count) continue; const m = u + w / 2, W = w - 0.62, l = W / 4, G = F.child([m, 0, 0], 0);
    for (let j = 1; j < 4; j++) shaft(G, (j - 2) * l, foot, spring, j === 2 ? 0.15 : 0.11); for (let j = 0; j < 4; j++) { ogive(G, (j - 2) * l, (j - 1) * l, spring, l * 0.72, 0.13, 0.26, bronze, 5); ogive(G, (j - 2) * l + 0.12, (j - 1) * l - 0.12, spring - 0.28, l * 0.5, 0.06, 0.12, brass, 4); foil(G, (j - 1.5) * l, foot + 0.55, 0.42, 1.3); }
    for (const s of SIDES) { ogive(G, s < 0 ? -2 * l : 0, s < 0 ? 0 : 2 * l, spring, l * 1.52, 0.2, 0.38); foil(G, s * l, spring + l * 0.98, l * 0.38, 1.7); foil(G, s * W * 0.415, 10.05, min(0.62, W * 0.075), 1.5); } ogive(G, -W / 2, W / 2, spring, 4.95, 0.34, 0.54, dark, 12); ogive(G, -W / 2 + 0.24, W / 2 - 0.24, spring, 4.6, 0.1, 0.62, brass, 12); foil(G, 0, spring + 3.36, 0.96, 2);
    for (const [Y, h, d] of [[foot + 1.06, 0.1, 0.3], [foot + 0.05, 0.12, 0.34], [10.98, 0.16, 0.5], [11.2, 0.12, 0.62], [10.72, 0.07, 0.36]]) G.box([0, Y, 0], [W, h, d], d > 0.6 ? brass : bronze, 0, 0.02);
    // the cresting, and a gable in the middle of the bay
    const n = round(W / 0.62); for (let j = 0; j < n; j++) { const v = ((j + 0.5) / n - 0.5) * W; if (abs(v) < W * 0.27) continue; G.lathe([v, 11.25, 0], [[0.05, 0], [0.04, 0.22], [0.12, 0.34], [0.05, 0.46], [0.08, 0.54], [0, 0.72]], bronze, 6); G.ring([v + (0.31 * W) / n / 0.62, 11.42, 0], 0.14, 0.024, bronze, 0, 12, 5); }
    for (const s of SIDES) { G.beam([s * W * 0.27, 11.2, 0], [0, 13.7, 0], 0.26, 0.4, bronze, 0.03); for (let j = 1; j < 5; j++) G.box([s * W * 0.27 * (1 - j / 5) + s * 0.13, 11.2 + 0.5 * j + 0.1, 0], [0.17, 0.15, 0.2], bronze, [0, 0, s * 0.8], 0.03); } { const a = W * 0.27, r = (a * 2.5) / (a + hypot(a, 2.5)); foil(G, 0, 11.24 + r, r * 0.98, 1.5); } G.box([0, 13.62, 0], [0.42, 0.34, 0.36], bronze, 0, 0.04); G.lathe([0, 13.7, 0], [[0.12, 0], [0.18, 0.1], [0.07, 0.22], [0.06, 0.5], [0, 0.5]], brass, 8); G.box([0, 14.45, 0], [0.12, 1.1, 0.12], brass, 0, 0.02); G.box([0, 14.62, 0], [0.62, 0.12, 0.12], brass, 0, 0.02);
    if (i % 2 === 0) { const a = F.world([u, 8.6, 0.5]), b = F.world([u + w, 8.6, 0.5]); swag(q, a, b, 1.5, 0.22); } if (i % 3 === 1) { const a = F.world([m + l, spring + l * 0.98 - l * 0.34, 0]); chain(q, [a[0], a[1] - 2.1, a[2]], a, 0.13); }
  }
  for (const s of SIDES) { const n = [sin(yaw) * s, cos(yaw) * s]; shelfOf(q, (u, v) => at(u * s, s * (0.38 + v)), y + 1.58, n, span - 1, { v: 0, each: 1.75, k: 1.05, drop: 1.05, light: 1, wax: 0.75 }); }
}

/* ---------- lamps ---------- */
// The lamp of a champion: a stand of wrought bronze, 3.8 m high, with a bowl of oil in an open basket
export function naveLamp(q, x, z, y, { lit = true, h = 3.8 } = {}) {
  const { M, c } = q, F = M.child([x, y, z], 0.3), k = h / 3.8, m = lit ? bronze : iron;
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU, P = (r, Y) => [sin(a) * r * k, Y * k, cos(a) * r * k]; for (const [r0, y0, r1, y1] of [[0.12, 0.95, 0.3, 0.62], [0.3, 0.62, 0.52, 0.3], [0.52, 0.3, 0.8, 0.12], [0.8, 0.12, 0.92, 0.05]]) F.beam(P(r0, y0), P(r1, y1), 0.11 * k, 0.1 * k, m, 0.02); F.ring(P(0.42, 0.62), 0.13 * k, 0.03 * k, m, [0, a + H, 0], 14, 5); F.lathe(P(0.92, 0), [[0, 0], [0.13, 0], [0.13, 0.05], [0, 0.08]], m, 8); }
  F.lathe([0, 0.55 * k, 0], [[0, 0], [0.12, 0.05], [0.2, 0.2], [0.1, 0.36], [0.075, 0.5], [0.075, 1.0], [0.17, 1.06], [0.2, 1.15], [0.17, 1.24], [0.075, 1.3], [0.07, 1.86], [0.14, 1.92], [0.1, 2.0], [0.22, 2.12], [0.12, 2.2], [0, 2.2]].map((p) => p.map((v) => v * k)), m, 14);
  F.lathe([0, 2.7 * k, 0], [[0, 0], [0.16, 0.02], [0.44, 0.14], [0.68, 0.36], [0.74, 0.52], [0.7, 0.52], [0.62, 0.38], [0.36, 0.22], [0, 0.18]].map((p) => p.map((v) => v * k)), m, 24);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, P = (r, Y) => [sin(a) * r * k, Y * k, cos(a) * r * k]; F.beam(P(0.72, 3.1), P(0.84, 3.5), 0.045 * k, 0.09 * k, m, 0.01); F.beam(P(0.84, 3.5), P(0.98, 3.86), 0.035 * k, 0.07 * k, m, 0.01); } for (const [r, Y] of [[0.76, 3.18], [0.85, 3.5]]) F.ring([0, Y * k, 0], r * k, 0.034 * k, m, [H, 0, 0], 30, 6);
  if (lit) { blaze(c, x, y + 3.16 * k, z, 0.5 * k); c.w.lamps.push([x, y + 3.4 * k, z, 1.5, y, 0xffb060, 9]); }
}
// The lamp that was kept: gilded brass with a glass over its flame, hung in three chains from a crook
export function keptLamp(q, x, z, y, n) {
  const { S, M, c } = q, [a, b] = [x - n[0] * 1.35, z - n[1] * 1.35], yaw = Math.atan2(n[0], n[1]), P = M.child([a, y, b], yaw); for (const [r, Y, h, t] of [[1.5, 0, 0.3, 0.55], [1.15, 0.3, 0.3, 0.66]]) S.block(a, y + Y + h / 2, b, r, h, r, yaw, t, { b: 0.05 });
  P.lathe([0, 0.6, 0], [[0.3, 0], [0.32, 0.1], [0.14, 0.3], [0.1, 0.6], [0.1, 2.2], [0.17, 2.28], [0.1, 2.4], [0.085, 4.6], [0.15, 4.7], [0, 4.85]], bronze, 14); let was = [0, 5.0, 0]; for (let i = 1; i <= 9; i++) { const t = (i / 9) * PI, p = [0, 5.0 + sin(t) * 0.8, 0.675 * (1 - cos(t))]; P.beam(was, p, 0.11, 0.11, bronze, 0.02); was = p; } P.ring([0, 4.9, 1.35], 0.13, 0.035, iron, [0, H, 0], 14, 6);
  const F = M.child([x, y + 1.5, z], 0.3), top = 3.05; F.lathe([0, 0, 0], [[0, -0.42], [0.09, -0.34], [0.05, -0.24], [0.16, -0.12], [0.26, 0.05], [0.2, 0.14], [0.4, 0.28], [0.66, 0.5], [0.72, 0.62], [0.6, 0.74], [0.3, 0.86], [0.24, 0.96], [0.3, 1.0], [0, 1.0]], gold, 28); for (const [r, Y] of [[0.72, 0.62], [0.27, 0.04], [0.3, 0.98]]) F.ring([0, Y, 0], r, 0.03, old, [H, 0, 0], 28, 6); F.lathe([0, top, 0], [[0.34, 0], [0.36, 0.05], [0.12, 0.2], [0.05, 0.34], [0, 0.36]], brass, 16);
  for (let i = 0; i < 3; i++) { const t = (i / 3) * TAU, p = F.world([sin(t) * 0.74, 0.74, cos(t) * 0.74]), o = F.world([sin(t) * 0.24, top, cos(t) * 0.24]); F.ring([sin(t) * 0.86, 0.56, cos(t) * 0.86], 0.17, 0.035, brass, [0, t + H, 0], 16, 6); chain(q, p, o, 0.11); }
  c.w.wicks.push([x, y + 2.8, z, 0.5]); c.w.halos.push([x, y + 2.85, z, 3.6, 0xffc060]); glow(q, x, y + 2.5, z, 2.6, 10); for (const s of SIDES) cluster(q, a + n[1] * s * 0.95, y, b - n[0] * s * 0.95, { r: 0.4, n: 6, k: 0.8, yaw });
}
