// The edges of the floors: balustrades with turned balusters and square newels, a thread of gold along their rails, and the arcades below them.
import { PRO } from './bench.js';
import { INK } from './materials.js';
import { fire } from './dress.js';
import { baluster, crag, finial, moulding, outline, spray } from './parts.js';

const { max, min, round, PI, abs, hypot } = Math;

// q: a part of the level. e: one edge of its floor, or a side of a stair (then e.y0 and e.y1 are the heights of its ends)
export function balustrade(q, e, { h = 0.95, gone = 0.1, every = 4.3 } = {}) {
  const { B, c } = q, { R } = B, L = e.L; if (L < 0.4) return; const lift = e.slope ? (u) => e.y0 + (e.y1 - e.y0) * (u / L + 0.5) : () => e.y, F = B.at(e.x, 0, e.z, e.yaw), v = -0.16, n = max(1, round(L / every)), s = L / n, front = [0, 0, 1], up = hypot(L, e.slope ? e.y1 - e.y0 : 0) / L;
  const line = (u0, u1, y, z = v) => [[u0, lift(u0) + y, z], [u1, lift(u1) + y, z]];
  for (let i = 0; i <= n; i++) {
    const u = -L / 2 + i * s, [x, z] = e.at(u, -v), y = lift(u), was = c.base; c.base = y; const first = c.once(x, z, 0.8); c.base = was;
    if (first) { F.loft([u, y - 0.12, v], 0.46, 0.46, [[0.07, 0], [0.07, 0.26], [0.02, 0.33], [0, 0.36], [0, h * 0.86], [0.03, h * 0.9], [0.09, h * 0.99], [0.09, h * 1.1], [0.02, h * 1.2], [-0.19, h * 1.32]], INK.pale, { coat: 'carved' }); F.loft([u, y - 0.12 + h, v], 0.46, 0.46, [[0.09, 0], [0.105, 0.012], [0.105, 0.045], [0.09, 0.06]], INK.gold, { top: false }); const lit = !B.S.fit && (c.newels = (c.newels ?? 0) + 1) % 5 === 0; if (lit) { const Y = y - 0.12 + h * 1.12; F.turn([u, Y, v], [[0.2, 0], [0.12, 0.05], [0.08, 0.12], [0.16, 0.18], [0.27, 0.27], [0.3, 0.36], [0.25, 0.36], [0.16, 0.3], [0, 0.29]], INK.gold, { n: 12 }); const [X, , Z] = F.world([u, 0, v]); fire(c, X, Y + 0.3, Z, 0.24, { power: 1.1 }); } else F.turn([u, y - 0.12 + h * 1.28, v], [[0.05, 0], [0.12, 0.06], [0.15, 0.15], [0.1, 0.25], [0.03, 0.31], [0, 0.35]], INK.pale, { n: 9 }); for (const k of [0, 1, 2, 3]) F.child([u, y, v], (k * PI) / 2).box([0, 0.3, 0.235], [0.26, h * 0.36, 0.025], INK.stone, { b: 0.008 }); }
    if (i === n) break; const a = u + 0.24, b = u + s - 0.24; if (b - a < 0.2) continue; const lost = !e.slope && s > 2.4 && R() < gone, cut = lost ? a + (b - a) * R(0.15, 0.4) : b;
    F.draw(line(a, b, 0.05), PRO.mould(0.2, 0.34), INK.stone, { joint: 2.4, face: front }); F.draw(line(a, b, 0.05, v - 0.02), PRO.mould(0.2, 0.34), INK.stone, { face: [0, 0, -1], ends: false });
    const m = round((b - a) / 0.4); for (let j = 0; j < m; j++) { const x_ = a + ((b - a) * (j + 0.5)) / m; if (lost && x_ > cut && R() < 0.8) continue; baluster(F, [x_, lift(x_) + 0.14, v], lost && x_ > cut ? 0.3 : h - 0.33, 0.95); }
    if (cut - a > 0.4) { F.draw(line(a, cut, h - 0.09), PRO.mould(0.2, 0.38), INK.pale, { joint: 2.4, face: front }); F.draw(line(a, cut, h - 0.09, v - 0.02), PRO.mould(0.2, 0.38), INK.pale, { face: [0, 0, -1], ends: false }); F.draw(line(a, cut, h - 0.17, v + 0.155), PRO.bead(0.022), INK.gold, { ends: false }); }
    if (lost) for (let j = 0; j < 3; j++) F.box([R(cut, b), lift(cut) + 0.02, v + R(-0.05, 0.4)], [R(0.3, 0.62), R(0.16, 0.24), R(0.24, 0.36)], INK.pale, { a: R(-0.7, 0.7), b: 0.04, coat: 'carved' });
  }
  // lilac that has seeded itself in the joints hangs over the edge
  if (!B.S.fit && !e.slope && L > 4 && R() < 0.6) { const u = R(-L * 0.35, L * 0.35); for (let i = 0; i < 7; i++) spray(B, F, [u + R(-0.8, 0.8), e.y + 0.15 - i * 0.36, -0.42 - R(0.1)], 0.42 - i * 0.03, 12); }
  void up; void moulding; void finial;
}

// The moulded edge of a way, under its balustrade, with a thread of gold in it. It rises with a stair
export function cornice({ B }, e) {
  const L = e.L; if (L < 0.6) return; const F = B.at(e.x, 0, e.z, e.yaw + PI), y = (u) => (e.slope ? e.y0 + (e.y1 - e.y0) * (0.5 - u / L) : e.y), line = (d, z) => [-1, 1].map((s) => [(s * L) / 2, y((s * L) / 2) + d, z]); // z looks out over the drop
  F.draw(line(-0.24, 0.1), PRO.mould(0.36, 0.56), INK.pale, { joint: 1.8 }); F.draw(line(-0.45, 0.24), PRO.bead(0.028), INK.gold, { ends: false }); F.draw(line(-0.66, 0), PRO.mould(0.46, 0.4), INK.stone, { joint: 1.4 });
}

// What carries a way over the clouds: pointed arches on tall piers, two walls of them with the dark between, and rock where a pier ends
export function arches({ B }, { at, along, L, half, level, deep, n }) {
  const F = B.at(at[0], 0, at[1], Math.atan2(-along[1], along[0])), s = (L - 0.8) / n, pw = 2, x0 = -L / 2 + 0.4;
  for (let i = 0; i <= n; i++) { const x = x0 + i * s, y = level(x), w = 2 * half + 0.1, h = deep + 1.4; F.loft([x, y - 0.5 - h, 0], pw, w, [[0.34, 0], [0.34, h * 0.42], [0.04, h * 0.46], [0.04, h * 0.7], [0.3, h * 0.73], [0.3, h * 0.76], [0, h * 0.79], [0, h]], INK.stone, { coat: 'wall' }); for (const z of [-1, 1]) F.loft([x, y - 0.6 - h * 0.62, z * (half + 0.22)], 0.8, 0.7, [[0.1, 0], [0.1, h * 0.3], [0, h * 0.34], [0, h * 0.5], [-0.3, h * 0.6]], INK.pale, { coat: 'carved' }); if (B.S.fit) continue; const [V, N, I, K] = crag(F.child([x, 0, 0]), half * 0.92, y - h + 0.6, y - h - 7, x * 3 + at[0], 0.16); B.push('carved', INK.rock, V, N, I, undefined, { jit: 0.1, tone: K }); }
  for (let i = 0; i < n; i++) {
    const a = x0 + i * s + pw / 2 - 0.05, b = x0 + (i + 1) * s - pw / 2 + 0.05, w = b - a, m = (a + b) / 2, low = min(level(a), level(m), level(b)); if (w < 1.6) continue; const up = min(w * 0.66, deep * 0.6), spring = low - 1.5 - up, O = outline(w, spring, spring, up, 0, 8).slice(1, -1), top = [0, 1, 2, 3, 4].map((j) => { const x = b - (w * j) / 4; return [x, level(x) - 0.35]; });
    for (const z of [-1, 1]) { F.plate([...O.slice().reverse().map(([x, y]) => [x + m, y]), ...top], z * (half - 0.32) + 0.35, 0.7, INK.stone, { coat: 'wall' }); F.draw(O.map(([x, y]) => [x + m, y - 0.02, z * (half + 0.06)]), PRO.mould(0.46, 0.4), INK.pale, { face: [0, 0, z], joint: 0.8 }); F.draw(O.map(([x, y]) => [x * 1.05 + m, y + 0.26, z * (half + 0.12)]), PRO.bead(0.03), INK.gold, { face: [0, 0, z], ends: false }); }
  }
}

// What a floor stands on where the camera sees it: a cornice with a thread of gold, pointed arches between buttresses, and rough wall under them
export function undercroft(q, e, { deep = 8.4 } = {}) {
  const { B } = q, L = e.L, y = e.y, F = B.at(e.x, y, e.z, e.yaw + PI); if (L < 0.3) return; const n = max(1, round(L / 4.6)), s = L / n, x0 = L / 2 + 0.25; // here z looks out over the drop
  F.draw([[-x0, -0.2, 0.16], [x0, -0.2, 0.16]], PRO.mould(0.34, 0.66), INK.pale, { joint: 2 }); F.draw([[-x0, -0.42, 0.3], [x0, -0.42, 0.3]], PRO.bead(0.03), INK.gold, { ends: false }); F.draw([[-x0, -0.58, 0.02], [x0, -0.58, 0.02]], PRO.mould(0.24, 0.5), INK.stone, { ends: false });
  F.loft([0, -deep - 9, -0.7], L + 0.5, 0.5, [[0, 0], [0, deep + 8.6]], INK.dark, { coat: 'wall' }); if (L < 1.6) return;
  const holes = Array.from({ length: n }, (_, i) => outline(s - 1.5, -deep + 0.6, -deep + 3.6, min(3.2, (s - 1.5) * 0.95), 0, 6).map(([a, b]) => [a - L / 2 + (i + 0.5) * s, b])); F.plate([[-L / 2 - 0.2, -deep], [L / 2 + 0.2, -deep], [L / 2 + 0.2, -0.5], [-L / 2 - 0.2, -0.5]], 0, 0.55, INK.stone, { holes, coat: 'wall' }); for (const h of holes) F.draw(h.map(([a, b]) => [a, b, 0.02]), PRO.mould(0.26, 0.24), INK.pale, { ends: false, joint: 0.9 });
  F.loft([0, -deep - 9, -0.1], L + 0.3, 0.9, [[0, 0], [0, 8.5], [0.16, 8.7], [0.16, 8.9], [0, 9.05]], INK.dark, { coat: 'wall' });
  for (let i = 0; i <= n; i++) { const u = -L / 2 + i * s; F.loft([u, -deep - 5, 0.2], 0.82, 0.9, [[0.34, 0], [0.34, 3.6], [0.2, 4.1], [0.2, 7.4], [0.06, 8], [0.06, deep + 3.1], [0, deep + 3.4], [0, deep + 4.3]], INK.stone, { coat: 'wall' }); F.loft([u, -1.5, 0.2], 0.82, 0.9, [[0, 0], [0.08, 0.1], [0.08, 0.2], [0, 0.3]], INK.pale); }
  void abs;
}
