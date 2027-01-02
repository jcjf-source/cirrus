// The stranded fleet, finished: hulls laid strake by strake over their ribs, masts with what is left of their rigging, and torn sails.
import { TAU } from '../../../gfx.js';
import { angle, at, len, lerp, rad } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { drift } from './shore.js';
import { add, cross, mix3, pick, sub, unit } from './bench.js';
import { INK } from './materials.js';
import { B, Ch, F, OLD, ROPE, W, curve, fire, lantern, place, shade } from './parts.js';

const { sin, cos, max, min, abs, ceil, floor, hypot, round, PI, sqrt } = Math;
const SAIL = ['cloth', INK.sail];

/* ---------- the hull ---------- */
const smooth = (P, x) => { let i = 1; while (i < P.length - 1 && P[i][0] < x) i++; const a = P[max(0, i - 2)], b = P[i - 1], c = P[i], d = P[min(P.length - 1, i + 1)], t = max(0, min(1, (x - b[0]) / (c[0] - b[0]))); return [1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)); };
WORKS.loft = (k, p, a, s, hero, L, open = false) => {
  const P = place(k, p, a), seed = pick(p[0], p[1]), far = !hero && s < 0.75, n = hero ? 54 : far ? 26 : 36, strakes = hero ? 17 : far ? 11 : 14;
  // how a frame of the ship is bent: [how far aft of its station, how wide, how high]
  const frame = curve([[0.67, 0.1, -5.1], [0.8, 0.5, -3.4], [0.9, 0.82, -1.2], [0.97, 1.0, 1.4], [1, 1.03, 4], [1, 1, 8]], 10), on = (x, q, side, out = 0) => { const [w, g] = smooth(L, x), h = L.floor === undefined ? g : max(g, L.floor), f = q * (frame.length - 1), i = min(frame.length - 2, floor(f)), [u, v, y] = mix3(frame[i], frame[i + 1], f - i), Y = y < 0 ? y : h < 0 ? h : (y / 8) * h; return P(x * u * s, Y * s, (w * v + out) * side * s); };
  const x0 = L[0][0], x1 = L.at(-1)[0], X = (i) => x0 + ((x1 - x0) * i) / n, torn = (x, q, side) => { if (L.gap && q > 0.84 && x > L.gap[0] && x < L.gap[1]) return true; if (open) {
      // Keep the aftercastle intact. From the break forward only
      // two to five strakes hang together below the rail.
      const jag = pick(floor(x / 5 + q * 1.7), floor(q * strakes), side);
      return q < .73 + .054 * sin(.2 * x + side) + .15 * (jag - .5) && x < 37 + 4 * jag && x > x0 + 5;
    } if (q < 0.3) return false; if (!hero && drift(x * 0.13 + seed * 9, q * 5 + side, 17) > 0.7) return true; const c = [x0 + (x1 - x0) * (0.3 + 0.4 * seed), 0.62], r = hypot((x - c[0]) / (hero ? 9 : 15), (q - c[1]) / 0.24); return side === (seed < 0.5 ? 1 : -1) && r + 0.5 * (pick(floor(x / 3), floor(q * strakes)) - 0.5) < 1; };
  for (const side of [1, -1]) {
    // the dark inside
    k.sheet(Array.from({ length: 9 }, (_, j) => Array.from({ length: n + 1 }, (_, i) => on(X(i), (open ? 0.77 : 0.1) + (open ? 0.23 : 0.9) * (j / 8), side, -0.9))), W('tar'), { both: true, tone: () => 0.5 });
    for (let j = 0; j < strakes; j++) { const q0 = j / strakes, q1 = (j + 1) / strakes, band = q1 > 0.74 && q0 < 0.86, wale = j === round(strakes * 0.62) || j === round(strakes * 0.9), out = wale ? 0.34 : 0.05 * pick(j, seed), ink = shade(q0 < 0.52 ? W('tar') : band ? W('timber') : W('tar'), (q0 < 0.52 ? 1.5 : band ? 1.05 : 1.9) * (0.78 + 0.4 * pick(j, side, seed)));
      let run = []; const lay = () => { if (run.length > 1) { const rows = run.map((i) => [on(X(i), q0 + 0.0015, side, out - 0.12), on(X(i), q0 + 0.004, side, out), on(X(i), q1 - 0.004, side, out + 0.02), on(X(i), q1 - 0.0015, side, out - 0.12)]); k.sheet(rows, ink, { along: true, flip: side < 0 }); } run = []; };
      for (let i = 0; i <= n; i++) { if (torn(X(i), q0, side)) { lay(); continue; } run.push(i); } lay(); }
    if (!open) for (let i = 0; i < n * 1.5; i++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / (n * 1.5); if (!torn(x, 0.62, side) || (L.gap && x > L.gap[0] && x < L.gap[1])) continue; k.beam(Array.from({ length: 9 }, (_, j) => on(x, 0.36 + 0.64 * (j / 8), side, -0.35)), 0.55 * s, 0.5 * s, shade(W('bone'), 0.62), { up: [cos(a), 0, sin(a)] }); }
    if (open) {
      // One frame every four metres. Keep daylight between the
      // futtocks, even when the ship is seen end-on from the basin.
      const up=[cos(a),0,sin(a)];
      for (let x = -48; x <= 52; x += 4) {
        const r=pick(x,side,9), intact=x>=36 || x < -44 || r<.44;
        const low=intact ? .004 : .13+.32*pick(x,side,11);
        const rib=(v)=>on(x,v,side,-.33);
        k.beam(Array.from({length:17},(_,j)=>rib(low+(.98-low)*j/16)),1.02,.97,
          shade(W('bone'),.55+.38*r),{up});
        if (intact) {
          const keel=mix3(on(x,0,1),on(x,0,-1),.5);
          k.beam([keel,rib(.006),rib(.039)],1.03,.91,shade(W('oak'),.78),{up});
        } else {
          // Torn fibres at the lost end of this rib.
          k.beam([rib(low+.016),rib(low-.025-.048*r)],.43,.56,shade(W('oak'),.78),{up});
        }
        if (x%8===0) k.beam([rib(.693),rib(.721)],1.16,1.18,F('rust'),{up});
      }
      // Stringers survive at the stern and around the prow. The span
      // in the middle has been torn through to the keel.
      for (const [from,to,q] of [[-51,-28,.48],[-52,-36,.31],[16,54,.49],[32,55,.29]]) {
        const m=ceil((to-from)/2);
        k.beam(Array.from({length:m+1},(_,j)=>on(from+(to-from)*j/m,q,side,-.72)),.6,.44,W('tar'));
      }
    }
    // rail and its posts
    // (L.gap: where her side is broken down for a road to pass over the deck)
    const rail = Array.from({ length: n + 1 }, (_, i) => { const o = on(X(i), 1, side); return [o[0], o[1] + 1.5 * s, o[2]]; }), whole = L.gap ? [rail.filter((_, i) => X(i) < L.gap[0]), rail.filter((_, i) => X(i) > L.gap[1])] : [rail]; for (const r of whole) if (r.length > 1) k.beam(r, 0.42 * s, 0.24 * s, shade(W('timber'), 0.9)); for (let i = 0; i <= n; i += far ? 2 : 1) { if (L.gap && X(i) >= L.gap[0] && X(i) <= L.gap[1]) continue; const o = on(X(i), 1, side); k.beam([o, [o[0], o[1] + 1.45 * s, o[2]]], 0.26 * s, 0.26 * s, W('tar'), { up: [cos(a), 0, sin(a)] }); }
    if ((!hero || L.gap) && s > 0.5) for (const q of L.gap ? [0.79] : [0.66, 0.8]) for (let x = -34; x < 40; x += 6.4) if ((!L.gap || x < L.gap[0] - 3 || x > L.gap[1] + 3) && !torn(x, q, side) && !torn(x + 2, q, side)) port(k, on(x, q, side, 0.1), a, side, (L.gap ? 0.95 : 0.8) * s, pick(x, q, seed) < 0.3);
  }
  if (open) {
    k.beam(Array.from({ length: n + 1 }, (_, i) => mix3(on(X(i), 0, 1), on(X(i), 0, -1), 0.5)), 1.5, 1.6, shade(W('timber'), 0.8));
    // The beam ends sit in pairs of actual standing frames.
    for (let x = -48; x <= 52; x += 8) k.beam([on(x,.71,1,-.6),on(x,.71,-1,-.6)],.96,.95,shade(W('timber'),.75));
  }
  // decks, plank by plank across their width
  const m = hero ? 40 : far ? 14 : 24, xs = Array.from({ length: n + 1 }, (_, i) => X(i)), across = (x, d = 0) => { const l = on(x, 1, 1), r = on(x, 1, -1); return Array.from({ length: m + 1 }, (_, j) => { const o = mix3(r, l, j / m); return [o[0], o[1] - d * s, o[2]]; }); }, planks = (xs, dark, d) => xs.length > 1 && k.sheet(xs.map((x) => across(x, d)), shade(W('oak'), 0.62 * dark), { along: true, tone: (u, v) => 0.72 + 0.5 * pick(round(v * m), seed), flip: true });
  // where a road goes over her the deck is gone, and one looks down into the hold
  if (L.gap) { const [g, e] = [L.gap[0] - 1.5, L.gap[1] + 1.5]; planks([...xs.filter((x) => x < g - 0.3), g], 1); planks([e, ...xs.filter((x) => x > e + 0.3)], 1); planks([L.gap[0] - 1.5, L.gap[0] + 0.4], 0.1, 3.4); planks([L.gap[0] + 0.4, L.gap[1] - 0.4], 0.16, 1.3); planks([L.gap[1] - 0.4, L.gap[1] + 1.5], 0.1, 3.4); } else planks(xs, 1);
  // stem and transom
  const stem = Array.from({ length: 14 }, (_, i) => { const f = on(x0, i / 13, 1), g = on(x0, i / 13, -1); return mix3(f, g, 0.5); }), fore = [-cos(a), 0, -sin(a)]; k.beam(stem.map((o, i) => add(o, fore, (0.5 + 2.2 * (i / 13) ** 2) * s)), 0.9 * s, 1.5 * s, W('tar'), { up: fore }); k.sheet(Array.from({ length: 14 }, (_, i) => { const l = on(x0, i / 13, 1), r = on(x0, i / 13, -1); return [l, add(mix3(l, r, 0.5), fore, (0.6 + 1.6 * (i / 13)) * s), r]; }), shade(W('tar'), 1.6), { both: true });
  k.sheet(Array.from({ length: 14 }, (_, i) => { const l = on(x1, i / 13, 1), r = on(x1, i / 13, -1); return Array.from({ length: 7 }, (_, j) => mix3(l, r, j / 6)); }), shade(W('timber'), 0.8), { both: true });
  return on; // fittings can follow a particular station, even after the hull has rolled
};
// a gunport with its lid triced up, and a muzzle in it
function port(k, o, a, side, s, lit) { const P = (u, y, v) => { const [x, z] = at([o[0], o[2]], a, u, v * side); return [x, o[1] + y, z]; }, c = W('tar'); k.polygon([P(-0.8 * s, -0.7 * s, 0.12), P(0.8 * s, -0.7 * s, 0.12), P(0.8 * s, 0.7 * s, 0.12), P(-0.8 * s, 0.7 * s, 0.12)][side > 0 ? 'slice' : 'reverse'](), lit ? ['ember', [0.075, 0.027, 0.007]] : shade(c, 0.25)); for (const [u, y, w, h] of [[-0.9, 0, 0.16, 1.7], [0.9, 0, 0.16, 1.7], [0, -0.82, 1.9, 0.16], [0, 0.82, 1.9, 0.16]]) k.prism([P((u - w / 2) * (u ? s : s), (y - h / 2) * s, 0), P((u + w / 2) * s, (y - h / 2) * s, 0), P((u + w / 2) * s, (y - h / 2) * s, 0.13), P((u - w / 2) * s, (y - h / 2) * s, 0.13)], [P((u - w / 2) * s, (y + h / 2) * s, 0), P((u + w / 2) * s, (y + h / 2) * s, 0), P((u + w / 2) * s, (y + h / 2) * s, 0.13), P((u - w / 2) * s, (y + h / 2) * s, 0.13)], shade(F('rust'), 0.4), { b: 0.02 }); k.beam([P(0, 0.86 * s, 0.1), P(0, 1.2 * s, 1.35 * s)], 1.7 * s, 0.12 * s, shade(c, 1.3)); }
WORKS.portsAlong = (k, p, q, y, h, sign = 1, count = floor(len(p, q) / 5.13)) => { const a = angle(p, q); for (let i = 0; i < count; i++) { const t = (i + 0.5) / count, u = lerp(p, q, t), Y = y + (h - y) * t, f = at(u, a, 0, 0.22 * sign); port(k, [f[0], k.y + Y, f[1]], a, sign, 1, pick(i, p[0]) < 0.22); WORKS.barrel(k, u, at(u, a, 0, 1.75 * sign), Y - 0.1, Y - 0.05, 0.34, false); } };
// the after castle: a gallery of lit windows between gilded posts
WORKS.castle = (k, p, a, s) => {
  const P = place(k, p, a), x0 = 34, x1 = 54, lit = pick(p[0], 7), H = [9.4, 15.6]; const c = shade(W('timber'), 0.75); for (const v of [-1, 1]) { k.prism([P(x0 * s, H[0] * s, v * 12.6 * s), P(x1 * s, H[0] * s, v * 11.6 * s), P(x1 * s, H[0] * s, v * 12.4 * s), P(x0 * s, H[0] * s, v * 13.4 * s)], [P(x0 * s, H[1] * s, v * 11.8 * s), P(x1 * s, (H[1] + 1.4) * s, v * 10.8 * s), P(x1 * s, (H[1] + 1.4) * s, v * 11.6 * s), P(x0 * s, H[1] * s, v * 12.6 * s)], c); for (let i = 0; i < 4; i++) port(k, P((37.5 + i * 4.4) * s, 12.4 * s, v * 12.75 * s), a, v, 0.8 * s, pick(i, lit) < 0.45); k.beam([P(x0 * s, H[1] * s, v * 12.2 * s), P(x1 * s, (H[1] + 1.4) * s, v * 11.2 * s)], 1.2 * s, 0.5 * s, shade(W('oak'), 0.7)); }
  k.prism([P(x0 * s, H[0] * s, -12 * s), P(x1 * s, H[0] * s, -11 * s), P(x1 * s, H[0] * s, 11 * s), P(x0 * s, H[0] * s, 12 * s)], [P(x0 * s, H[1] * s, -12 * s), P(x1 * s, (H[1] + 1.2) * s, -11 * s), P(x1 * s, (H[1] + 1.2) * s, 11 * s), P(x0 * s, H[1] * s, 12 * s)], shade(W('oak'), 0.5));
  // the stern itself
  for (const [y, n] of [[10.2, 6], [13.2, 5]]) for (let i = 0; i < n; i++) { const z = ((i - (n - 1) / 2) * 20) / n, on = pick(i, y, lit) < 0.6; k.box(at(p, a, (x1 + 0.35) * s, z * s), 0.5 * s, 2.3 * s, y * s, 2.1 * s, on ? ['ember', [1.5, 0.66, 0.17]] : shade(W('tar'), 0.6), a); for (const e of [-1, 0, 1]) k.box(at(p, a, (x1 + 0.6) * s, (z + e * 1.15) * s), 0.35 * s, 0.24 * s, (y - 0.2) * s, 2.5 * s, B('aged'), a); k.box(at(p, a, (x1 + 0.6) * s, z * s), 0.3 * s, 2.3 * s, (y + 1) * s, 0.14 * s, B('aged'), a); }
  for (const y of [9.4, 12.6, 15.7]) k.box(at(p, a, (x1 + 0.5) * s, 0), 1 * s, 22 * s, y * s, 0.42 * s, B('aged'), a);
  if (lit > 0.3) {
    // The stern light stands on a bracket over the transom. Transform
    // its foot, collar and lamp together even on a listing wreck.
    const u=(x1+1)*s, post=h=>P(u,h*s,0);
    k.beam([P((x1-.13)*s,13.62*s,0),post(15.92)],.49*s,.51*s,W('tar'));
    k.spindle(post(15.67),post(17.41),[[.53*s,0],[.4*s,.22],[.27*s,.28],
      [.26*s,.72],[.79*s,.9],[.83*s,1],[0,1]],B('aged'),{n:12});
    lantern(k,post(17.4),2.4*s,{strength:1.1,reach:9,real:false});
  }
};

/* ---------- masts ---------- */
WORKS.mast = (k, p, a, base, H, spread = 1, brace = 0) => {
  const r = H / 34, P = (u, v, h) => { const [x, z] = at(p, a, u, v); return [x, k.y + base + h, z]; }, s0 = pick(p[0], p[1], H), far = k.layer === 'surrounds';
  k.lathe(p, base - 1, [[0.95 * r, 0], [0.9 * r, 0.3 * H], [0.7 * r, 0.6 * H + 1], [0.62 * r, 0.6 * H + 1.05], [0.5 * r, 0.86 * H], [0.34 * r, H], [0, H + 0.2 * r]], shade(W('timber'), 0.9), { n: far ? 10 : 16, tone: (t) => 0.7 + 0.5 * t }); for (const f of [0.08, 0.22, 0.36, 0.49]) k.lathe(p, base + H * f, [[(0.93 - 0.35 * f) * r, 0], [(1.03 - 0.35 * f) * r, 0.05 * r], [(1.03 - 0.35 * f) * r, 0.34 * r], [(0.93 - 0.35 * f) * r, 0.4 * r]], f === 0.22 ? OLD : F('black'), { n: far ? 10 : 16 });
  // the top, and the doubling above it
  k.lathe(p, base + 0.575 * H, [[0.8 * r, 0], [2.6 * r, 0.7 * r], [2.75 * r, 0.75 * r], [2.75 * r, 1.05 * r], [0.7 * r, 1.05 * r]], W('tar'), { n: 14 }); for (let i = 0; i < 7; i++) { const t = (i / 7) * TAU, q = at(p, t, 2.6 * r); k.tube([[q[0], k.y + base + 0.575 * H + r, q[1]], [q[0], k.y + base + 0.575 * H + 2.3 * r, q[1]]], 0.07 * r, W('tar'), { n: 5 }); } k.tube(Array.from({ length: 14 }, (_, i) => { const q = at(p, (i / 14) * TAU, 2.6 * r); return [q[0], k.y + base + 0.575 * H + 2.3 * r, q[1]]; }), 0.09 * r, W('timber'), { n: 5, closed: true });
  // yards lie across the ship; each has slipped a little
  const yards = [[0.5, 15], [0.76, 10.5], [0.92, 7]]; yards.forEach(([f, l], i) => { if (far && i === 2 && s0 < 0.4) return; const tilt = (pick(i, s0) - 0.5) * 0.32, yaw = brace + (pick(i, s0, 3) - 0.5) * 0.7, h = f * H, end = (t) => P(l * r * t * sin(yaw) * 1 + 0.9 * r, l * r * t * cos(yaw), h + l * r * t * tilt), A = end(-1), Z = end(pick(i, 5, s0) < 0.25 ? 0.45 : 1); k.spindle(A, Z, [[0.02, 0], [0.16 * r, 0.02], [0.36 * r, 0.4], [0.36 * r, 0.6], [0.16 * r, 0.98], [0.02, 1]], shade(W('timber'), 0.85), { n: 8 }); const top = P(0, 0, h + 4.6 * r); k.tube([A, top, Z], 0.05 * r, OLD, { n: 4, cap: false });
    if (pick(i, 9, s0) < 0.78) sail(k, A, Z, H * (i ? 0.2 : 0.3) * (0.8 + 0.3 * pick(i, s0, 6)), [cos(a-yaw), 0, sin(a-yaw)], s0 * 9 + i); });
  // shrouds and ratlines down to each side
  for (const v of [-1, 1]) { const foot = [-1.5, -0.5, 0.5, 1.5].map((i) => P(i * 1.9 * r, v * 12.6 * spread, base ? 0.5 : 1.8)), tip = P(0, v * 0.6 * r, 0.575 * H); if (!base) for (const q of foot.slice(1, 3)) k.box([q[0], q[2]], 0.42, 0.42, 0, 1.9, F('rust'), a); foot.forEach((q) => k.tube([q, mix3(q, tip, 0.5), tip], 0.06 * r, OLD, { n: 4, cap: false })); const m = far ? 13 : 22; for (let j = 1; j < m; j++) { if (pick(j, v, s0) < 0.2) continue; k.tube(foot.map((q) => mix3(q, tip, j / m)), 0.035 * r, OLD, { n: 3, cap: false }); } }
};
// what is left of a square sail under its yard: three cloths wide or six, blown a little, and torn from the foot up
export function sail(k, A, Z, drop, way, seed) {
  const l = hypot(...sub(Z, A)), n = max(8, round(l / 1.1)), m = 9, cut = Array.from({ length: n + 1 }, (_, j) => { const u = j / n; return max(0.12, (0.72 + 0.34 * sin(u * 5 + seed) * 0.7) * (0.55 + 0.45 * pick(j, seed)) * (pick(floor(j / 3), seed, 2) < 0.22 ? 0.35 : 1)); }), o = [pick(seed) * 9, pick(seed, 2) * 9];
  k.sheet(Array.from({ length: m + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j) => { const u = j / n, t = (i / m) * cut[j], b = sin(PI * min(1, t * 0.9)) * (0.16 + 0.05 * sin(u * 9 + seed)) * drop + 0.05 * drop * sin(u * 14 + t * 4 + seed) * t, q = mix3(A, Z, 0.04 + 0.92 * u); return [q[0] + way[0] * b, q[1] - t * drop - 0.05 * drop * sin(u * PI), q[2] + way[2] * b]; })), shade(SAIL, 0.75 + 0.5 * pick(seed, 4)), { both: false, uv: (i, j) => [(j / n) * l + o[0], (i / m) * cut[j] * drop + o[1]] });
  for (let j = 0; j < 5; j++) { const q = mix3(A, Z, 0.1 + 0.8 * pick(j, seed, 8)), d = drop * (0.4 + 0.8 * pick(j, seed)); k.tube([q, [q[0] + 0.3 * way[0], q[1] - d * 0.6, q[2] + 0.3 * way[2]], [q[0] + 0.1, q[1] - d, q[2]]], 0.03, OLD, { n: 3, cap: false }); }
}

/* ---------- the prow that lies across a cove ---------- */
WORKS.wreck = (k0, p, a = 0, s = 1) => {
  // she lies over on one side with the salt drifted up against her
  const k = k0.warp({ o: [p[0], k0.y, p[1]], a: a, pitch: 0.17 * (pick(p[0], p[1]) < 0.5 ? 1 : -1), roll: -0.05 }), heap = Ch('salt');
  // The warped bench already carries the quay's elevation. Build
  // the hull from its local keel, leaving salt on the parent bench.
  k.y=0;
  p = [p[0], p[1]]; for (let i = 0; i < 9; i++) { const q = at(p, a, (i % 2 ? 1 : -1) * (0.75 + 0.55 * pick(i, p[0])) * s * (i > 6 ? 0.3 : 1), (-3.4 + i * 0.9) * s), r = (0.55 + 0.6 * pick(i, p[1])) * s; k0.lump([q[0], k0.y, q[1]], [r * 1.4, 0.34 * r, r * 1.1], i + p[0], heap, { detail: 4, a: a + i, rough: 0.06, base: -0.2 }); }
  const P = place(k, p, a), Q = (u, y, v) => P(u * s, y * s, v * s), S = [[-3.4, 3.35, 4.7], [-2.2, 3.2, 5.0], [-0.9, 2.85, 5.4], [0.5, 2.2, 5.9], [1.8, 1.25, 6.5], [2.9, 0.18, 7.2]], C = [[0.1, 0], [0.55, 0.12], [0.86, 0.34], [1, 0.62], [1.04, 1]], on = (z, f, side, out = 0) => { const [w, h] = smooth(S, z), q = f * (C.length - 1), i = min(C.length - 2, floor(q)), c = mix3([...C[i], 0], [...C[i + 1], 0], q - i); return Q((c[0] * w + out) * side, c[1] * h - 0.1, z); };
  k.beam(curve([Q(0, -0.1, -4.4), Q(0, 0.1, -1), Q(0, 0.5, 1.9), Q(0, 2.6, 3.05), Q(0, 5.4, 3.5), Q(0, 8.1, 3.9)], 5), 0.62 * s, 0.7 * s, shade(W('bone'), 0.75), { up: [cos(a + rad(90)), 0.4, sin(a + rad(90))] });
  for (const side of [1, -1]) { for (let i = 0; i < 7; i++) { const z = -3.3 + i * 0.95, top = side > 0 && (i === 2 || i === 3) ? 0.6 : 0.96 + 0.16 * pick(i, side); k.beam(Array.from({ length: 10 }, (_, j) => on(z, min(1, (j / 9) * top), side, -0.12)), 0.32 * s, 0.34 * s, shade(W('bone'), 0.65 + 0.3 * pick(i, side)), { up: [cos(a + rad(90)), 0, sin(a + rad(90))] }); } const n = 13; for (let j = 0; j < n; j++) { const f = (j + 0.5) / n; if (side > 0 ? f > 0.62 && pick(j, 3) < 0.34 : f > 0.4 && pick(j, 5) < 0.1) continue; const z0 = side > 0 && f > 0.4 ? -3.2 + 2.9 * pick(j, 9) : -3.7 + 0.7 * pick(j, side), rows = Array.from({ length: 11 }, (_, i) => { const z = z0 + ((2.95 - z0) * i) / 10; return [on(z, f - 0.5 / n, side, 0.04), on(z, f - 0.485 / n, side, 0.17), on(z, f + 0.48 / n, side, 0.12), on(z, f + 0.5 / n, side, 0.03)]; }); k.sheet(rows, shade(W(f < 0.35 ? 'tar' : 'timber'), (f < 0.35 ? 1.7 : 0.9) * (0.75 + 0.4 * pick(j, side))), { along: true, both: true }); } }
  for (let i = 0; i < 6; i++) { const z = -3 + i * 0.95, A = on(z, 0.72, -1, -0.1), B = on(z, 0.72, 1, -0.1); if (pick(i, p[0]) < 0.2) continue; const t = pick(i, p[1]) < 0.35 ? 0.55 : 1; k.beam([A, [0, 1, 2].map((q) => A[q] + (B[q] - A[q]) * t * 0.5 + (q === 1 ? 0.14 * s : 0)), [0, 1, 2].map((q) => A[q] + (B[q] - A[q]) * t)], 0.26 * s, 0.24 * s, shade(W('bone'), 0.6)); }
  for (let i = 0; i < 9; i++) { const z = -3.5 + 0.55 * i, f = 0.97; if (pick(i, p[0], 4) < 0.2) continue; const a0 = on(z, f, i % 2 ? 1 : -1, 0.05), h = (0.7 + 1.3 * pick(i, 6)) * s; k.beam([a0, [a0[0], a0[1] + h * 0.6, a0[2]], [a0[0], a0[1] + h, a0[2]]], 0.2 * s, 0.24 * s, shade(W('bone'), 0.75), { up: [cos(a + rad(90)), 0, sin(a + rad(90))], taper: (t) => 1 - 0.55 * t }); }
  for (const e of [-1, 1]) { k.beam(Array.from({ length: 9 }, (_, i) => on((e < 0 ? -3.7 : -1.6) + ((2.9 - (e < 0 ? -3.7 : -1.6)) * i) / 8, 0.66, e, 0.2)), 0.2 * s, 0.26 * s, shade(W('tar'), 2)); const A = on(-1.5, 1, e, 0.1), B = on(1.6, 0.98, e, 0.1); k.tube([0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [0, 1, 2].map((q) => A[q] + (B[q] - A[q]) * t - (q === 1 ? 4.2 * s * t * (1 - t) * 0.8 : 0))), 0.05 * s, ROPE, { n: 5 }); }
  k.spindle(Q(0, 5.7, 2.9), Q(0.2, 9.6, 8.4), [[0.3 * s, 0], [0.26 * s, 0.5], [0.16 * s, 1], [0, 1.01]], shade(W('timber'), 1), { n: 10 });
};
void B; void ROPE; void fire; void cross; void unit; void abs; void ceil; void sqrt;
