// The edges of the floors: balustrades with turned balusters and square newels, a thread of gold along their rails, and the arcades below them.
import { PRO } from './bench.js';
import { INK } from './materials.js';
import { boulder, fire } from './dress.js';
import { baluster, crag, finial, moulding, outline, petal, spray } from './parts.js';

const { max, min, round, PI, abs, hypot } = Math;

// q: a part of the level. e: one edge of its floor, or a side of a stair (then e.y0 and e.y1 are the heights of its ends)
export function balustrade(q, e, { h = 1.08, gone = 0.1, every = 4.3 } = {}) {
  const { B, c } = q, { R } = B, L = e.L; if (L < 0.4) return; const lift = e.slope ? (u) => e.y0 + (e.y1 - e.y0) * (u / L + 0.5) : () => e.y, F = B.at(e.x, 0, e.z, e.yaw), v = -0.16, n = max(1, round(L / every)), s = L / n, front = [0, 0, 1], up = hypot(L, e.slope ? e.y1 - e.y0 : 0) / L;
  const line = (u0, u1, y, z = v) => [[u0, lift(u0) + y, z], [u1, lift(u1) + y, z]];
  for (let i = 0; i <= n; i++) {
    const u = -L / 2 + i * s, [x, z] = e.at(u, -v), y = lift(u), was = c.base; c.base = y; const first = c.once(x, z, 0.8); c.base = was;
    if (first) { F.loft([u, y - 0.12, v], 0.52, 0.52, [[0.07, 0], [0.07, 0.26], [0.02, 0.33], [0, 0.36], [0, h * 0.86], [0.03, h * 0.9], [0.09, h * 0.99], [0.09, h * 1.1], [0.02, h * 1.2], [-0.19, h * 1.32]], INK.pale, { coat: 'carved' }); F.loft([u, y - 0.12 + h, v], 0.52, 0.52, [[0.09, 0], [0.105, 0.012], [0.105, 0.045], [0.09, 0.06]], INK.gold, { top: false }); const lit = !B.S.fit && (c.newels = (c.newels ?? 0) + 1) % 5 === 0; if (lit) { const Y = y - 0.12 + h * 1.12; F.turn([u, Y, v], [[0.2, 0], [0.12, 0.05], [0.08, 0.12], [0.16, 0.18], [0.27, 0.27], [0.3, 0.36], [0.25, 0.36], [0.16, 0.3], [0, 0.29]], INK.gold, { n: 12 }); const [X, , Z] = F.world([u, 0, v]); fire(c, X, Y + 0.3, Z, 0.24, { power: 1.1 }); } else F.turn([u, y - 0.12 + h * 1.28, v], [[0.05, 0], [0.12, 0.06], [0.15, 0.15], [0.1, 0.25], [0.03, 0.31], [0, 0.35]], INK.pale, { n: 9 }); for (const k of [0, 1, 2, 3]) F.child([u, y, v], (k * PI) / 2).box([0, 0.3, 0.265], [0.26, h * 0.36, 0.025], INK.stone, { b: 0.008 }); }
    if (i === n) break; const a = u + 0.24, b = u + s - 0.24; if (b - a < 0.2) continue; const lost = !e.slope && s > 2.4 && R() < gone, cut = lost ? a + (b - a) * R(0.15, 0.4) : b;
    F.draw(line(a, b, 0.05), PRO.mould(0.2, 0.34), INK.stone, { joint: 2.4, face: front }); F.draw(line(a, b, 0.05, v - 0.02), PRO.mould(0.2, 0.34), INK.stone, { face: [0, 0, -1], ends: false });
    const m = round((b - a) / 0.46); for (let j = 0; j < m; j++) { const x_ = a + ((b - a) * (j + 0.5)) / m; if (lost && x_ > cut && R() < 0.8) continue; baluster(F, [x_, lift(x_) + 0.14, v], lost && x_ > cut ? 0.3 : h - 0.33, 1.3); }
    if (cut - a > 0.4) { F.draw(line(a, cut, h - 0.09), PRO.mould(0.2, 0.38), INK.pale, { joint: 2.4, face: front }); F.draw(line(a, cut, h - 0.09, v - 0.02), PRO.mould(0.2, 0.38), INK.pale, { face: [0, 0, -1], ends: false }); F.draw(line(a, cut, h - 0.17, v + 0.155), PRO.bead(0.022), INK.gold, { ends: false }); }
    if (lost) for (let j = 0; j < 3; j++) F.box([R(cut, b), lift(cut) + 0.02, v + R(-0.05, 0.4)], [R(0.3, 0.62), R(0.16, 0.24), R(0.24, 0.36)], INK.pale, { a: R(-0.7, 0.7), b: 0.04, coat: 'carved' });
  }
  // lilac that has seeded itself in the joints hangs over the edge
  if (B.S.fit || e.slope) return; for (let k = min(3, round(L / 9 + R(0.2, 0.9))); k > 0 && L > 3; k--) { const u = R(-L * 0.42, L * 0.42), m = round(R(5, 11)); spray(B, F, [u, e.y + h, v], 0.5, 14); for (let i = 0; i < m; i++) spray(B, F, [u + R(-0.7, 0.7) * (1 - i / m), e.y + h * 0.8 - i * 0.4, -0.5 - R(0.12)], 0.46 - (0.26 * i) / m, 11); }
  for (let i = min(60, L * 3); i > 0; i--) { const u = R(-L / 2, L / 2), d = 0.25 + R() ** 2 * 2.6; petal(B, F.world([u, e.y + 0.03, d])); }
  void up; void moulding; void finial;
}

// The moulded edge of a way, under its balustrade, with a thread of gold in it. It rises with a stair
export function cornice({ B }, e) {
  const L = e.L; if (L < 0.6) return; const F = B.at(e.x, 0, e.z, e.yaw + PI), y = (u) => (e.slope ? e.y0 + (e.y1 - e.y0) * (0.5 - u / L) : e.y), line = (d, z) => [-1, 1].map((s) => [(s * L) / 2, y((s * L) / 2) + d, z]); // z looks out over the drop
  F.draw(line(-0.24, 0.1), PRO.mould(0.36, 0.56), INK.pale, { joint: 1.8 }); F.draw(line(-0.45, 0.24), PRO.bead(0.028), INK.gold, { ends: false }); F.draw(line(-0.66, 0), PRO.mould(0.46, 0.4), INK.stone, { joint: 1.4 });
}

// What carries a way over the clouds: pointed arches on tall piers, two walls of them with the dark between, and rock where a pier ends
export function arches({ B, c }, { at, along, L, half, level, deep, n }) {
  const F = B.at(at[0], 0, at[1], Math.atan2(-along[1], along[0])), s = (L - 0.8) / n, pw = 2, x0 = -L / 2 + 0.4;
  for (let i = 0; i <= n; i++) { const x = x0 + i * s, y = level(x), w = 2 * half + 0.1, clear = [-half - 2, 0, half + 2].every((z) => { const [X, , Z] = F.world([x, 0, z]); return !(c.lay.shapeOf(X, Z) && c.lay.ground(X, Z) < y - 4); }), h = clear ? max(deep + 1.4, y + 34) : deep + 1.4; F.loft([x, y - 0.5 - h, 0], pw, w, [[0.5, 0], [0.5, h - deep * 1.5], [0.24, h - deep * 1.5 + 0.8], [0.24, h - deep * 0.95], [0.04, h - deep * 0.95 + 0.8], [0.04, h - deep * 0.42], [0.3, h - deep * 0.38], [0.3, h - deep * 0.34], [0, h - deep * 0.3], [0, h]].filter(([, v], i) => !i || v > 0), INK.stone, { coat: 'wall' }); for (const z of [-1, 1]) F.loft([x, y - 1.6 - deep * 0.8, z * (half + 0.22)], 0.9, 0.7, [[0.1, 0], [0.1, deep * 0.4], [0, deep * 0.46], [0, deep * 0.66], [-0.36, deep * 0.8]], INK.stone, { coat: 'wall' }); if (clear) { for (const [v, o] of [[h - deep * 1.5 + 0.35, 0.5], [h - deep * 0.95 + 0.35, 0.28]]) { F.loft([x, y - 0.5 - h + v, 0], pw, w, [[o - 0.1, -0.3], [o + 0.16, -0.18], [o + 0.16, 0.1], [o - 0.3, 0.6]], INK.pale, { coat: 'carved', foot: true }); for (const z of [-1, 1]) { const g = F.child([x, y - 0.5 - h + v, z * (w / 2 + o - 0.1)], z > 0 ? 0 : PI); g.plate([[-0.7, 0.1], [0.7, 0.1], [0, 1.5]], 0.3, 0.9, INK.stone, { coat: 'carved' }); } } footing(B, F.child([x, 0, 0]), pw * 1.3, w * 0.7, x + at[1]); }
    if (B.S.fit || clear) continue; const [V, N, I, K] = crag(F.child([x, 0, 0]), half * 0.92, y - h + 0.6, y - h - 7, x * 3 + at[0], 0.16); B.push('carved', INK.rock, V, N, I, undefined, { jit: 0.1, tone: K }); }
  for (let i = 0; i < n; i++) {
    const a = x0 + i * s + pw / 2 - 0.05, b = x0 + (i + 1) * s - pw / 2 + 0.05, w = b - a, m = (a + b) / 2, low = min(level(a), level(m), level(b)); if (w < 1.6) continue; const up = min(w * 0.66, deep * 0.6), spring = low - 1.5 - up, O = outline(w, spring, spring, up, 0, 8).slice(1, -1), top = [0, 1, 2, 3, 4].map((j) => { const x = b - (w * j) / 4; return [x, level(x) - 0.35]; });
    for (const z of [-1, 1]) { F.plate([...O.slice().reverse().map(([x, y]) => [x + m, y]), ...top], z * (half - 0.32) + 0.35, 0.7, INK.stone, { coat: 'wall' }); F.draw(O.map(([x, y]) => [x + m, y - 0.02, z * (half + 0.06)]), PRO.mould(0.46, 0.4), INK.pale, { face: [0, 0, z], joint: 0.8 }); F.draw(O.map(([x, y]) => [x * 1.05 + m, y + 0.26, z * (half + 0.12)]), PRO.bead(0.03), INK.gold, { face: [0, 0, z], ends: false }); }
  }
}

// rock and fallen stone round the foot of a pier, where it stands in the cloud
function footing(B, F, w, d, seed) { if (B.S.fit) return; for (let i = 0; i < 3; i++) { const v = Math.sin(seed * 12.9 + i * 78.2) * 43758.5, e = v - Math.floor(v), a = i * 2.2 + e * 2; boulder(B, F.child([Math.sin(a) * w * 0.9, 0, Math.cos(a) * d * 0.7 + 0.4]), 1.5 + 2 * e, -14.5 - 3.5 * e - i, round(seed * 3) + i * 7); } }
// What a floor stands on where the camera sees it: a cornice with a thread of gold, pointed arches between buttresses, and rough wall under them
export function undercroft(q, e, { deep = 8.4 } = {}) {
  const { B } = q, L = e.L, y = e.y, F = B.at(e.x, y, e.z, e.yaw + PI); if (L < 0.3) return; const n = max(1, round(L / 4.6)), s = L / n, x0 = L / 2 + 0.25; // here z looks out over the drop
  F.draw([[-x0, -0.2, 0.16], [x0, -0.2, 0.16]], PRO.mould(0.34, 0.66), INK.pale, { joint: 2 }); F.draw([[-x0, -0.42, 0.3], [x0, -0.42, 0.3]], PRO.bead(0.03), INK.gold, { ends: false }); F.draw([[-x0, -0.58, 0.02], [x0, -0.58, 0.02]], PRO.mould(0.24, 0.5), INK.stone, { ends: false });
  F.loft([0, -deep - 9, -0.7], L + 0.5, 0.5, [[0, 0], [0, deep + 8.6]], INK.dark, { coat: 'wall' }); if (L < 1.6) return;
  const holes = Array.from({ length: n }, (_, i) => outline(s - 1.5, -deep + 0.6, -deep + 3.6, min(3.2, (s - 1.5) * 0.95), 0, 6).map(([a, b]) => [a - L / 2 + (i + 0.5) * s, b])); F.plate([[-L / 2 - 0.2, -deep], [L / 2 + 0.2, -deep], [L / 2 + 0.2, -0.5], [-L / 2 - 0.2, -0.5]], 0, 0.55, INK.stone, { holes, coat: 'wall' }); for (const h of holes) F.draw(h.map(([a, b]) => [a, b, 0.02]), PRO.mould(0.26, 0.24), INK.pale, { ends: false, joint: 0.9 });
  // a second, plainer tier under it, down into the cloud, unless some lower floor is there
  const foot = y + 32, open = [-0.5, 0, 0.5].every((u) => [-3, 1, 5].every((d) => { const [X, , Z] = F.world([u * L, 0, d]); return !(q.c.lay.shapeOf(X, Z) && q.c.lay.ground(X, Z) < y - 3); })); if (foot > deep + 10 && open) {
    // it grows thicker downwards in three stages, each under a weathered course, and so do its buttresses; some of them have lost their head
    const t = foot - deep - 8.9, a = t * 0.34, b = t * 0.68, m = max(1, round(L / 11)), w = L / m; F.loft([0, -foot, -0.4], L + 0.3, 0.9, [[1.5, 0], [1.4, a - 0.9], [0.85, a], [0.78, b - 0.8], [0.3, b], [0.24, t - 0.5], [0, t]], INK.dark, { coat: 'wall' }); for (const [v, o] of [[a - 0.5, 1.32], [b - 0.4, 0.72]]) F.draw([[-L / 2 - o, -foot + v, o + 0.16], [L / 2 + o, -foot + v, o + 0.16]], PRO.mould(0.6, 0.66), INK.pale, { joint: 2.2 });
    for (let i = L < 7 ? 1 : 0; i <= m; i++) { const u = -L / 2 + i * w, lost = B.R() < 0.24 && i && i < m, T = foot - deep - 5, k = 0.9 + B.R(0.3); F.loft([u, -foot, 0.3], 1.9 * k, 1.6, [[1.9, 0], [1.8, a - 1.6], [1.1, a - 0.4], [1.02, b - 1.2], [0.44, b], ...(lost ? [[0.42, b + 1.6], [0.1, b + 1.9]] : [[0.38, T - 1.9], [0, T - 0.6], [0, T]])], INK.stone, { coat: 'wall' });
      for (const [v, o] of [[a - 1.5, 1.8], [b - 1.1, 1.02]]) F.loft([u, -foot + v, 0.3], 1.9 * k, 1.6, [[o - 0.05, -0.34], [o + 0.16, -0.22], [o + 0.16, 0.08], [o - 0.3, 0.56]], INK.pale, { coat: 'carved', foot: true }); if (lost) for (let j = 0; j < 4; j++) F.box([u + B.R(-0.7, 0.7), -foot + b + 1.7 - (j === 3 ? 0.2 : 0), 0.6 + B.R(-0.3, 0.6)], [B.R(0.5, 1), B.R(0.4, 0.9), B.R(0.5, 0.9)], INK.stone, { a: B.R(-0.3, 0.3), b: 0.07, coat: 'carved' }); footing(B, F.child([u, -y, 1.8]), 2.6, 2, u + e.x); }
    if (L > 7) for (let i = 0; i < m; i++) { const O = outline(w * 0.52, -foot + b + 0.5, -foot + b + (t - b) * 0.5, min(4, w * 0.45, (t - b) * 0.36), 0, 6).map(([c, d]) => [c - L / 2 + (i + 0.5) * w, d, 0.36]); F.draw(O, PRO.mould(0.5, 0.5), INK.pale, { ends: false, joint: 1.1 }); } }
  F.loft([0, -deep - 9, -0.1], L + 0.3, 0.9, [[0, 0], [0, 8.5], [0.16, 8.7], [0.16, 8.9], [0, 9.05]], INK.dark, { coat: 'wall' });
  for (let i = 0; i <= n; i++) { const u = -L / 2 + i * s; F.loft([u, -deep - 5, 0.2], 0.82, 0.9, [[0.34, 0], [0.34, 3.6], [0.2, 4.1], [0.2, 7.4], [0.06, 8], [0.06, deep + 3.1], [0, deep + 3.4], [0, deep + 4.3]], INK.stone, { coat: 'wall' }); F.loft([u, -1.5, 0.2], 0.82, 0.9, [[0, 0], [0.08, 0.1], [0.08, 0.2], [0, 0.3]], INK.pale); }
  void abs;
}

// clusters of wax tapers that people have set down just inside the edge of a floor
export function tapers(c, p, q, { every = 7, inset = 1.25 } = {}) {
  const { B } = q, { R } = B; if (B.S.fit) return; B.as('tapers', () => { for (const e of c.edges(p.id)) { const n = Math.floor(e.L / every); for (let i = 0; i < n; i++) {
    const [x, z] = e.at(((i + 0.5) / n - 0.5) * e.L, -inset), F = B.at(x, p.y, z, R(6)), m = round(R(6, 11)); if (!c.once(x, z, 1.4)) continue; F.turn([0, 0, 0], [[0.62, 0], [0.6, 0.03], [0.3, 0.05], [0, 0.05]], INK.wax, { n: 11 });
    for (let j = 0; j < m; j++) { const a = j * 2.4, d = 0.13 * Math.sqrt(j) + 0.02, h = R(0.18, 0.62) * (1 - j * 0.04), t = R(0.045, 0.08), u = [Math.sin(a) * d, 0, Math.cos(a) * d]; F.turn(u, [[t * 1.5, 0], [t * 1.1, 0.04], [t, 0.1], [t, h - 0.02], [t * 0.8, h], [t * 0.4, h - 0.02], [0, h - 0.02]], INK.wax, { n: 7 }); const [X, Y, Z] = F.world([u[0], h, u[2]]); fire(c, X, Y, Z, 0.1, { power: 0.24, lamp: j ? 0 : 0.35 }); }
  } } });
}
