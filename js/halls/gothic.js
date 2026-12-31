// The Gothic parts of the halls, cut stone by stone to any size: pointed arches in several orders, clustered piers, coursed walls with
// openings in them, tracery and the ribs of a vault. S is the quarry of js/halls/stone.js. A place on a wall is (u, y): u metres along
// it from the middle of its edge, which is on the right for whoever looks at it from the floor.
import { T, TAU, cyl } from '../gfx.js';
import { turned } from './stone.js';

const { sin, cos, PI, abs, max, min, hypot, atan2, acos, round, sqrt } = Math;
const SIDES = [-1, 1];
const times = (t, k) => (typeof t === 'number' ? t * k : t.map((v) => v * k));

// How far up an opening w wide goes: q is the radius of its two arcs, as a part of its width. 0.5 is round, 1 is steep
export const rise = (w, q = 0.86) => sqrt(max(0, (w * q) ** 2 - (w * q - w / 2) ** 2));
// is (u, y) inside the opening?
export const within = (w, spring, q = 0.86, out = 0) => (u, y) => { if (y < spring) return abs(u) < w / 2 + out; const r = w * q; return hypot(abs(u) - w / 2 + r, y - spring) < r + out; };

// A pointed arch on the edge e. Each order is a ring of wedges, and stands further back than the one outside it
export function arch(S, e, { u = 0, y = 0, w = 4, spring = 4, q = 0.86, orders = 3, t = 0.34, deep = 1.2, back = 0.24, v = 0, tone = 0.66, piece = 0.62, whole = [1, 1], hood = true } = {}) { S.part('arch', (of) => {
  if (S.fit) for (const s of SIDES) if (whole[s < 0 ? 0 : 1] > 0) { const [x, z] = e.at(u + s * (w / 2 + (orders * t) / 2), v); S.fit.feet.push({ what: 'arch', of, p: [x, y + spring, z] }); }
  for (let o = 0; o < orders + (hood ? 1 : 0); o++) {
    const lip = o === orders, thick = lip ? 0.16 : t, r0 = w * q + o * t, r = r0 + thick / 2, cx = w * q - w / 2, end = acos(min(1, cx / r)), d = lip ? 0.3 : max(0.3, deep - (orders - 1 - o) * back * 2), n = max(3, round((r * end) / piece));
    for (const s of SIDES) { const part = whole[s < 0 ? 0 : 1]; for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * end; if (a > end * part) continue; const X = (r * cos(a) - cx) * s, Y = spring + r * sin(a), [x, z] = e.at(u + X, v + (lip ? -deep / 2 - 0.06 : 0)); S.block(x, y + Y, z, thick - 0.008, (r * end) / n - 0.014, d, e.yaw, times(tone, (o % 2 ? 0.9 : 1.04) * (lip ? 1.15 : 1)), { roll: s > 0 ? a : PI - a, b: 0.03, jit: 0.13 }); } }
  }
}); }
// what carries it on either side: a jamb with a slender column for each order
export function jambs(S, e, { u = 0, y = 0, w = 4, spring = 4, orders = 3, t = 0.34, deep = 1.2, back = 0.24, v = 0, tone = 0.66, sides = SIDES } = {}) { S.part('jamb', () => {
  for (const s of sides) for (let o = 0; o < orders; o++) {
    const d = max(0.3, deep - (orders - 1 - o) * back * 2), X = u + s * (w / 2 + (o + 0.5) * t); let h = 0.5; const [x, z] = e.at(X, v);
    S.block(x, y + 0.25, z, t + 0.14, 0.5, d + 0.18, e.yaw, times(tone, 0.95)); while (h < spring - 0.05) { const k = min(spring - h, 0.62 * S.R(0.85, 1.15)); S.block(x, y + h + k / 2, z, t - 0.006, k - 0.012, d - 0.12, e.yaw, times(tone, 0.94), { jit: 0.13 }); h += k; }
    S.block(x, y + spring - 0.12, z, t + 0.16, 0.24, d + 0.2, e.yaw, times(tone, 1.12)); S.block(x, y + spring - 0.32, z, t + 0.05, 0.16, d + 0.08, e.yaw, tone);
    const [p, l] = e.at(X, v - d / 2 + 0.02); S.add(cyl(t * 0.34, t * 0.34, spring - 0.8, 8), [p, y + spring / 2 + 0.05, l], { tone: times(tone, 1.1) });
    S.fit?.stands.push({ what: 'jamb', p: [x, y, z], r: 0.1 });
  }
}); }

// A wall of courses along e. top and bottom are heights over u, hole says where it is open
export function wall(S, e, { from = -e.L / 2, to = e.L / 2, y = 0, top, hole, h = 0.52, w = 1.15, d = 0.9, v = 0, tone = 0.58, glow, rough = 1 } = {}) {
  const peak = typeof top === 'function' ? top : () => top; let under, course = [];
  // half of a stone lies on the stones below it, or on the arch round an opening
  const held = (a, b, q) => { if (!under) return true; if (w > 1.9 && b - a < 0.5 && !under.some((s) => s[0] < b - 0.1 && s[1] > a + 0.1)) return false; let n = 0; for (let i = 0; i < 5; i++) { const u = a + ((i + 0.5) / 5) * (b - a); if (under.some((s) => u > s[0] - 0.02 && u < s[1] + 0.02) || hole?.(u, q - h / 2)) n++; } return n >= 3; };
  for (let q = y, i = 0, any = true; any && i < 90; q += h, i++) {
    any = false; under = i ? course : null; course = []; const off = (i % 2) * 0.5 + S.R(-0.14, 0.14);
    for (let j = -1; from + j * w < to; j++) {
      let a = max(from, from + (j + off) * w), b = min(to, from + (j + 1 + off) * w); if (b - a < 0.06) continue;
      const m = (a + b) / 2; if (q + h * 0.55 > peak(m)) continue; any = true;
      if (hole) { const A = hole(a + 0.05, q + h / 2), B = hole(b - 0.05, q + h / 2); if (A && B) continue; if (A || B) { let lo = a, hi = b; for (let k = 0; k < 5; k++) { const c = (lo + hi) / 2; if (hole(c, q + h / 2) === A) lo = c; else hi = c; } if (A) a = lo; else b = hi; if (b - a < 0.12) continue; } }
      if (!held(a, b, q)) continue; course.push([a, b]); if (!i && S.fit) S.fit.stands.push({ what: 'wall', p: [...e.at((a + b) / 2, v)].toSpliced(1, 0, q), r: 0.1 });
      const loose = q + 1.6 * h > peak(m), [x, z] = e.at((a + b) / 2 + (loose ? S.R(-0.06, 0.06) : 0), v + S.R(-0.03, 0.03) * rough);
      S.block(x, q + h / 2, z, b - a - 0.014, h - 0.012, d + (loose ? S.R(-0.24, 0.05) : S.R(-0.05, 0.05) * rough), e.yaw + (loose ? S.R(-0.1, 0.1) : 0), tone, { jit: 0.17, glow, b: loose ? 0.06 : 0.026, face: loose ? 0 : 1, roll: loose ? S.R(-0.05, 0.05) : 0 });
    }
  }
}
// the top of something that fell long ago: steps up and down between two heights
export const broken = (lo, hi, seed, pitch = 1.7) => (u) => { const n = Math.floor(u / pitch), f = (k) => abs(sin(k * 12.9898 + seed * 78.233) * 43758.5453) % 1; return lo + (hi - lo) * (0.65 * f(n) + 0.35 * f(Math.floor(u / pitch / 3) + 50)); };

// A pier of many shafts round a core. broken: how far up it still stands, with a jagged end
export function pier(S, x, z, { y = 0, h = 8, r = 0.8, n = 8, yaw = 0, tone = 0.66, capital = true, snapped = false, base = true } = {}) { S.part('pier', () => {
  if (S.fit && base) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) S.fit.stands.push({ what: 'pier', p: [x + (cos(yaw) * a + sin(yaw) * b) * r * 1.3, y, z + (cos(yaw) * b - sin(yaw) * a) * r * 1.3], r: 0.15 });
  S.solid(x, z, r * 1.45, r * 1.45, yaw, { y, h });
  const foot = base ? 0.62 * r : 0; if (base) { S.block(x, y + foot * 0.3, z, r * 3, foot * 0.6, r * 3, yaw, times(tone, 0.95)); S.block(x, y + foot * 0.8, z, r * 2.66, foot * 0.42, r * 2.66, yaw + (n === 8 ? 0 : 0), times(tone, 1.05)); }
  const top = capital ? h - 0.9 * r : h; let q = foot;
  // the core in drums, each a little turned against the next
  while (q < top - 0.05) { const k = min(top - q, r * 1.05 * S.R(0.85, 1.15)), last = snapped && q + k >= top - 0.05; S.add(new T.CylinderGeometry(r * 0.8, r * 0.8, k - 0.02, 12, 1), [x, y + q + k / 2, z], { tone: times(tone, 0.86), r: [last ? S.R(-0.05, 0.05) : 0, S.R(TAU), last ? S.R(-0.05, 0.05) : 0], jit: 0.12 }); q += k; }
  for (let i = 0; i < n; i++) {
    const a = yaw + (i / n) * TAU, R = i % 2 ? r * 0.27 : r * 0.34, X = x + sin(a) * r * 0.86, Z = z + cos(a) * r * 0.86, end = snapped ? top * S.R(0.72, 0.99) : top;
    if (base) S.add(turned([[R * 1.7, 0], [R * 1.75, R * 0.5], [R * 1.25, R * 0.8], [R * 1.4, R * 1.1], [R, R * 1.5]], 8), [X, y + foot, Z], { tone: times(tone, 1.08) });
    S.add(cyl(R, R, end - foot, 8), [X, y + (foot + end) / 2, Z], { tone: times(tone, 1.04), jit: 0.1 });
    if (capital) S.add(turned([[R * 1.15, 0], [R * 1.35, R * 0.2], [R * 1.1, R * 0.5], [R * 1.3, R * 1.4], [R * 2.1, R * 2.2]], 8), [X, y + top - 0.02, Z], { tone: times(tone, 1.14) });
  }
  if (snapped) for (let i = 0; i < 5; i++) { const a = S.R(TAU), d = S.R(0.1, 0.62) * r, t = r * S.R(0.4, 0.9); S.block(x + sin(a) * d, y + top + t * 0.35, z + cos(a) * d, r * S.R(0.4, 0.8), t, r * S.R(0.4, 0.8), S.R(TAU), times(tone, 1.05), { roll: S.R(-0.3, 0.3), b: 0.06 }); }
  if (capital) for (const [a, k, m] of [[0.42, 2.5, 0.22], [0.2, 2.8, 0.22]]) S.block(x, y + h - a * r + 0.06 * r, z, r * k, r * m, r * k, yaw, times(tone, 1.12));
}); }

// bars of stone along a curve in the plane of a wall. P: [u, y] ...
export function bars(S, e, P, { y = 0, w = 0.2, d = 0.3, v = 0, tone = 0.7 } = {}) {
  for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], l = hypot(b[0] - a[0], b[1] - a[1]), [x, z] = e.at((a[0] + b[0]) / 2, v); S.block(x, y + (a[1] + b[1]) / 2, z, l + w * 0.32, w, d, e.yaw, tone, { roll: atan2(b[1] - a[1], b[0] - a[0]), b: w * 0.2, jit: 0.06 }); }
}
const curve = (w, spring, q, u = 0, n = 6) => { const r = w * q, cx = r - w / 2, end = acos(cx / r), L = []; for (let i = 0; i <= n; i++) { const a = (i / n) * end; L.push([u - (r * cos(a) - cx), spring + r * sin(a)]); } for (let i = n - 1; i >= 0; i--) { const a = (i / n) * end; L.push([u + (r * cos(a) - cx), spring + r * sin(a)]); } return L; };
const ring = (u, y, r, n = 12, from = 0, to = TAU) => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [u + cos(a) * r, y + sin(a) * r]; });
// The tracery of a window: two lights under a foiled ring. gone: 0 whole, under 0.3 the foils have fallen, above that the ring and one light as
// well. What is left still hangs together. Without a shaft the two lights meet in a pendant, and a lantern can hang from it: its lowest point is
// `spring - w * 0.05 - bar * 2.6` above y
export function tracery(S, e, { u = 0, y = 0, w = 4, spring = 4, q = 0.86, foot = 0, v = 0, tone = 0.72, bar = 0.2, shaft = true, gone = 0, detail = 1 } = {}) {
  const o = { y, w: bar, d: bar * 1.7, v, tone }, up = rise(w, q), half = w / 2, low = spring - half * 0.1, small = rise(half, q), R = min(half * 0.47, (up - small) * 0.62 + half * 0.1), Y = spring + up - R * 1.75;
  const lost = gone < 0.1 ? 0 : gone < 0.3 ? 1 : 2, dead = lost === 2 ? (S.R() < 0.5 ? -1 : 1) : 0, draw = (P) => bars(S, e, P, o);
  for (const s of SIDES) if (s !== dead) {
    draw(curve(half - bar * 0.4, low, q, u + (s * half) / 2, 5 * detail));
    if (lost < 2) draw(curve(half * 0.8, low + bar * 0.2, 0.62, u + (s * half) / 2, 4 * detail));
  }
  if (lost < 2) draw(ring(u, Y, R, 14 * detail));
  if (!lost) for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2 + PI / 4;
    bars(S, e, ring(u + cos(a) * R * 0.5, Y + sin(a) * R * 0.5, R * 0.42, 6 * detail, a - 1.9, a + 1.9), { ...o, w: bar * 0.7 });
  }
  if (!shaft && lost < 2) { const [x, z] = e.at(u, v); S.part('corbel', () => { S.add(turned([[0.02, -bar * 2.6], [bar * 0.7, -bar * 2.2], [bar * 0.5, -bar * 1.7], [bar * 1.3, -bar * 0.7], [bar * 1.35, 0], [0, bar * 0.4]], 8), [x, y + low, z], { tone }); }); }
  if (shaft) { const [x, z] = e.at(u, v); S.add(cyl(bar * 0.62, bar * 0.62, low - foot, 8), [x, y + (low + foot) / 2, z], { tone }); S.block(x, y + low, z, bar * 2.3, bar * 1.3, bar * 2.3, e.yaw, tone); S.block(x, y + foot + 0.12, z, bar * 2.4, 0.24, bar * 2.4, e.yaw, tone); }
}

// A rib from one place to another over a height: a string of stones along a pointed curve. P: [x, y, z] of its two feet
export function rib(S, a, b, { peak, w = 0.42, d = 0.5, tone = 0.62, from = 0, to = 1, n = 18, q = 0.8, stub = false } = {}) {
  const L = hypot(b[0] - a[0], b[2] - a[2]), top = rise(L, q), at = (t) => { const u = abs(t - 0.5) * L, r = L * q, y = sqrt(max(0, r * r - (u + r - L / 2) ** 2)) / top; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + y * (peak - (a[1] + b[1]) / 2), a[2] + (b[2] - a[2]) * t]; };
  const yaw = atan2(b[0] - a[0], b[2] - a[2]);
  S.part('rib', (of) => { if (S.fit) for (const [t, whole] of [[from, from === 0], [to, to === 1]]) if (whole || !stub) S.fit.feet.push({ what: 'rib', of, p: at(t), snapped: !whole });
  for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n; if (t1 <= from || t0 >= to) continue; const p = at(t0), r = at(t1), l = hypot(r[0] - p[0], r[1] - p[1], r[2] - p[2]), pitch = -atan2(r[1] - p[1], hypot(r[0] - p[0], r[2] - p[2])); S.block((p[0] + r[0]) / 2, (p[1] + r[1]) / 2, (p[2] + r[2]) / 2, w, d, l + 0.03, yaw, tone, { pitch, b: 0.07, jit: 0.1 }); } });
  return at;
}

