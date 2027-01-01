// The working gear of the Silent Sea, finished: posts, chain, lanterns, casks, anchors, ribs and shells. Each takes the same place as the
// grey piece of that name, whose arguments it is given.
import { TAU } from '../../../gfx.js';
import { angle, at, len, lerp, rad } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { add, cross, dot, mix3, pick, sub, unit } from './bench.js';
import { INK, coat } from './materials.js';
import { plankInk } from './shore.js';
import { EMBER } from '../../../firelight.js';

const { sin, cos, max, min, abs, ceil, floor, hypot, round, PI, sqrt } = Math;
export const W = (n) => ['wood', INK[n]], F = (n) => ['iron', INK[n]], B = (n = 'brass') => ['brass', INK[n]], St = (n) => ['stone', INK[n]], Ch = (n) => ['chalk', INK[n]], N = (n = 'pearl') => ['nacre', INK[n]], ROPE = ['rope', INK.rope], OLD = ['rope', [0.2, 0.17, 0.13]];
export const shade = ([m, c], k) => [m, c.map((v) => v * k)];
// a point of a thing that stands at p and is turned by a: u to its right, v to its front
export const place = (k, p, a) => (u, y, v = 0) => { const [x, z] = at(p, a, u, v); return k.v([x, z], y); };
// a smooth line through a few points
export function curve(P, per = 6, closed = false) { const n = P.length, out = [], g = (i) => (closed ? P[((i % n) + n) % n] : P[max(0, min(n - 1, i))]); for (let i = 0; i < (closed ? n : n - 1); i++) for (let j = 0; j < per; j++) { const t = j / per, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); out.push(b.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } if (!closed) out.push(P.at(-1)); return out; }

/* ---------- light ---------- */
export function fire(k, p, strength = 1, { reach = 7, floor = k.y, real = true, halo = 1 } = {}) {
  const [x, y, z] = k.moved?.(p) ?? p;
  const { w, fires } = k.c; fires.push([x, y, z, 0.62 * strength, reach]); if (real && k.layer !== 'surrounds') w.lamps?.push([x, y, z, strength, floor, EMBER, reach + 3]); if (halo) w.halos?.push([x, y, z, 1.5 * halo * sqrt(strength), 0xffa54a]);
}
// Four panes in an iron cage with a flame in it. o: the middle of its foot
export function lantern(k, [x, y, z], s = 1, { a = 0, strength = 1, ink = F('black'), glow = INK.amber, ring = true, ...more } = {}) {
  const p = [x, z], h = y - k.y; k.lathe(p, h, [[0, 0], [0.3 * s, 0], [0.33 * s, 0.05 * s], [0.27 * s, 0.11 * s], [0, 0.11 * s]], ink, { n: 10 });
  k.lathe(p, h + 0.11 * s, [[0.19 * s, 0], [0.225 * s, 0.14 * s], [0.225 * s, 0.46 * s], [0.17 * s, 0.6 * s]], ['ember', glow], { n: 10, tone: (t) => 0.5 + 0.75 * sin(PI * min(1, t * 1.15)) }); k.lathe(p, h + 0.15 * s, [[0.03 * s, 0], [0.08 * s, 0.1 * s], [0.02 * s, 0.34 * s]], ['ember', INK.flame], { n: 6 });
  for (let i = 0; i < 6; i++) { const t = a + (i / 6) * TAU, q = at(p, t, 0.27 * s), r = at(p, t, 0.2 * s); k.tube([[q[0], y + 0.09 * s, q[1]], [q[0], y + 0.5 * s, q[1]], [r[0], y + 0.7 * s, r[1]]], 0.018 * s, ink, { n: 5, cap: false }); }
  for (const f of [0.3, 0.52]) k.lathe(p, h + f * s, [[0.262 * s, 0], [0.29 * s, 0.015 * s], [0.262 * s, 0.03 * s]], ink, { n: 12 }); k.lathe(p, h + 0.68 * s, [[0, 0], [0.33 * s, 0], [0.31 * s, 0.05 * s], [0.16 * s, 0.2 * s], [0.13 * s, 0.2 * s], [0.13 * s, 0.28 * s], [0.17 * s, 0.3 * s], [0.04 * s, 0.39 * s], [0, 0.39 * s]], ink, { n: 12 });
  if (ring) k.tube(Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * TAU, q = at(p, a, 0.09 * s * cos(t)); return [q[0], y + 1.14 * s + 0.09 * s * sin(t), q[1]]; }), 0.016 * s, ink, { n: 5, closed: true });
  fire(k, [x, y + 0.38 * s, z], strength, { reach: 5 + 2.4 * s, ...more });
}
// Face a freestanding light into the quay from the nearest exposed
// edge. The cut edges end at the bridge mouths, even on a round island.
function quayBearing(k, [x,z]) {
  let best = Infinity, bearing;
  for (const edge of k.c.lay.edges) {
    if (edge.source.item?.id !== k.part.id) continue;
    const {a,b,n} = edge, dx = b.x-a.x, dz = b.y-a.y;
    const length2 = dx*dx + dz*dz;
    if (length2 < .01) continue;
    const u = x-a.x, v = z-a.y;
    const t = max(0, min(1, (u*dx+v*dz)/length2));
    const d = (u-t*dx)**2 + (v-t*dz)**2;
    if (d < best) {
      best = d;
      bearing = Math.atan2(n.y,n.x);
    }
  }
  return bearing;
}
WORKS.lamp = (k, p, h = 3.4, s = 1, y = 0) => { // a post with an arm, and a storm lantern hung from it
  // The stand is solid, but a player can walk under its projecting
  // bracket. Leave room below the iron rim on the short harbour lights.
  const post = y === 0 && h >= 2.2;
  const a = (post ? quayBearing(k,p) : undefined) ?? pick(p[0], p[1])*TAU;
  const e = 0.72*s;
  if (post) {
    h = max(h, 2.32 + 1.36*s);
    // Give both ends of the arm one level footing. On a salt step
    // the light at the tip otherwise rises away from the rigid cage.
    if (k.part.outline) k.heavy.push([...at(p, a, e/2), .9*s + .32]);
  }
  const P = place(k, p, a), H = y + h;
  if (h < 2.2) { k.box(p, 0.5 * s, 0.5 * s, y, h - 1.05 * s, INK_.timber, a); lantern(k, P(0, H - 1.05 * s), s, { a }); return; }
  k.lathe(p, y, [[0, 0], [0.36 * s, 0], [0.36 * s, 0.14 * s], [0.24 * s, 0.2 * s], [0.19 * s, 0.42 * s], [0, 0.42 * s]], F('iron'), { n: 10 }); k.prism([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => P(u * 0.12 * s, y + 0.3 * s, v * 0.12 * s)), [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => P(u * 0.095 * s, H + 0.18 * s, v * 0.095 * s)), W('timber'));
  k.tube(curve([P(0.05, H - 0.75 * s), P(e * 0.55, H - 0.42 * s), P(e, H - 0.02 * s)], 5), 0.034 * s, F('iron'), { n: 6 }); k.tube([P(-0.16 * s, H, 0), P(e + 0.12 * s, H + 0.02 * s, 0)], 0.04 * s, F('iron'), { n: 6 }); k.tube([P(e, H, 0), P(e, H - 0.2 * s, 0)], 0.014 * s, F('black'), { n: 5 }); for (const f of [0.3, 0.72]) k.box(p, 0.27 * s, 0.27 * s, y + h * f, 0.07 * s, INK_.iron, a);
  lantern(k, P(e, H - 1.36 * s), 0.98 * s, { a, floor: k.y + y }); k.tube(curve([P(-0.12 * s, H - 0.3 * s), P(-0.2 * s, H - 0.9 * s, 0.1), P(-0.13 * s, H - 1.5 * s)], 5), 0.022 * s, ROPE, { n: 5 });
};
const INK_ = { timber: 0x806e5e, oak: 0xaa9175, tar: 0x474a4b, iron: 0x545f65, rust: 0x936d54, wall: 0x727c7c, stone: 0x909796, pale: 0xc7c6b7, brass: 0xc39f67 };
WORKS.floatLight = (k, p, s = 1) => { // a can buoy with a lantern in its cage
  const y = k.c.water - k.y, a = pick(p[0]) * TAU, d = 0.09 * (pick(p[1]) - 0.5), P = place(k, p, a), T = (u, h, v = 0) => { const q = P(u, y + h * s, v); return [q[0] + h * d, q[1], q[2] + h * d * 0.6]; };
  k.lathe(p, y, [[0, -0.5 * s], [0.62 * s, -0.4 * s], [0.9 * s, -0.05 * s], [0.95 * s, 0.14 * s], [0.9 * s, 0.24 * s], [0.62 * s, 0.4 * s], [0.4 * s, 0.46 * s], [0, 0.46 * s]], F('rust'), { n: 18, tone: (t) => 0.6 + 0.5 * t }); k.lathe(p, y + 0.08 * s, [[0.96 * s, 0], [1.02 * s, 0.03 * s], [1.02 * s, 0.09 * s], [0.95 * s, 0.12 * s]], F('black'), { n: 18 });
  for (let i = 0; i < 4; i++) { const t = (i / 4) * TAU, u = cos(t), v = sin(t); k.tube([T(0.46 * s * u, 0.36, 0.46 * s * v), T(0.3 * s * u, 1.55, 0.3 * s * v), T(0.05 * s * u, 2.05, 0.05 * s * v)], 0.032 * s, F('iron'), { n: 5 }); } for (const [h, r] of [[0.8, 0.41], [1.5, 0.315]]) k.tube(Array.from({ length: 12 }, (_, i) => T(r * s * cos((i / 12) * TAU), h, r * s * sin((i / 12) * TAU))), 0.024 * s, F('iron'), { n: 5, closed: true });
  lantern(k, T(0, 0.56), 0.95 * s, { a, floor: k.c.water, strength: 0.9, real: true, reach: 5 }); k.c.sea?.buoy(...p); (k.c.wet ??= []).push([...p, 3.2 * s]);
};

/* ---------- wood ---------- */
WORKS.pile = (k, p, h = 3, r = 0.34, y = 0) => { const s = pick(p[0], p[1]), n = 12, lean = [(pick(p[0], 2) - 0.5) * 0.05 * h, (pick(p[1], 3) - 0.5) * 0.05 * h], row = (H, R, e = 0) => Array.from({ length: n }, (_, j) => { const t = (j / n) * TAU, q = R * (1 + 0.09 * sin(t * 3 + s * 9) + 0.05 * sin(t * 5 + s * 20)), f = H / h; return [p[0] + cos(t) * q + lean[0] * f, k.y + y + H + e * (pick(j, s) - 0.3), p[1] + sin(t) * q + lean[1] * f]; }), c = shade(W(s < 0.35 ? 'timber' : 'oak'), 0.7 + 0.35 * s);
  k.sheet([row(-0.4, r * 1.08), row(h * 0.3, r * 1.03), row(h * 0.7, r * 0.97), row(h - r * 0.22, r * 0.94, r * 0.3), row(h, r * 0.72, r * 0.5), row(h - r * 0.05, 0.01, 0)], c, { around: true, along: true, tone: (u) => 0.72 + 0.4 * u });
  const band = (H, R, th) => { const f = H / h, q = [p[0] + lean[0] * f, p[1] + lean[1] * f]; k.lathe(q, y + H, [[R, 0], [R * 1.09, 0.012], [R * 1.09, th - 0.012], [R, th]], F('iron'), { n: 14 }); }; if (h > 1.4) band(h * 0.78, r * 1.02, 0.09); if (h > 2.6 || s > 0.6) { const f = 0.5, q = [p[0] + lean[0] * f, p[1] + lean[1] * f]; for (let i = 0; i < 4; i++) k.tube(Array.from({ length: 14 }, (_, j) => { const t = (j / 14) * TAU; return [q[0] + cos(t) * r * 1.1, k.y + y + h * f + i * 0.062 + 0.02 * sin(t + i), q[1] + sin(t) * r * 1.1]; }), 0.034, ROPE, { n: 5, closed: true }); } };
WORKS.boards = (k, p, a, w, d, n, joined = false) => {
  // A board lies straight between its joists. Level the bed before
  // drifting the salt, with room for the surrounding ground triangles.
  // Span a long run with several circles to keep the banks alongside.
  if (k.part.outline) {
    const along = w >= d, length = max(w,d), width = min(w,d);
    const count = ceil(length / max(4, width)), span = length / count;
    const r = hypot(span/2, width/2) + 1.1;
    for (let i = 0; i < count; i++) {
      const u = (i + .5) * span - length/2;
      const base = [...at(p, a, along ? u : 0, along ? 0 : u), r];
      (k.boardBeds ??= []).push(base);
      k.heavy.push(base);
    }
  }
  // Boards crossing the pools clear the slick at 53 mm. Raise the
  // joists with them so a missing plank still reveals a sound joint.
  const rise = k.part.id==='pool-bed'||k.part.id==='shell-bank' ? .061 : 0;
  for (const u of [-.36,0,.36]) k.box(at(p,a,u*w),.24,d+.5,-.1,.112+rise,shade(W('tar'),1.6),a);
  // Where several bays make one walkway, match both the board ends
  // and the grain. Loose tongues can still have torn or missing boards.
  for (let j = 0; j < n; j++) {
    const c=pick(j,p[0],1), e=pick(j,p[1],2);
    if(!joined && c<.05)continue;
    const l=joined?w-.03:w*(.86+.14*e), b=d/n-.03;
    const cut=joined?0:(c-.5)*.3*(w>4?1:.3);
    const q=at(p,a,cut,((j-(n-1)/2)*d)/n);
    const t=joined?a:a+(pick(j,w,5)-.5)*.02, h=.038+.021*e+rise;
    const box=y=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>k.v(at(q,t,u*l/2,v*b/2),y));
    // Seat the underside more than a distant mesh cell below the
    // walking face. Otherwise both sides can snap to the buried corner
    // at a distance, leaving only the joists showing through the salt.
    k.prism(box(-.17),box(h),plankInk(e,c),{b:.011,tone:1});
    if(b>.26 && w>2) for (const side of [-1,1]) {
      const u=side*.36*w-cut;
      k.drum(at(q,t,u),.043,h-.006,.019,F('black'),6);
    }
  }
};
WORKS.crate = (k, p, a = 0, s = 1, y = 0) => { const w = 1.5 * s, d = 1.26 * s, h = 1.28 * s, c = W('oak'); k.box(p, w * 0.94, d * 0.94, y, h * 0.97, c, a); for (let i = 0; i < 5; i++) { const Y = y + 0.05 * s + (i * (h - 0.06 * s)) / 5, t = plankInk(pick(i, p[0]), pick(i, p[1])); k.box(p, w, d, Y, (h - 0.06 * s) / 5 - 0.022, t, a); } for (const u of [-1, 1]) for (const v of [-1, 1]) k.box(at(p, a, (u * w) / 2, (v * d) / 2), 0.15 * s, 0.15 * s, y, h + 0.03 * s, W('timber'), a); for (const u of [-1, 0, 1]) k.box(at(p, a, u * w * 0.36), 0.2 * s, d * 1.03, y + h - 0.01, 0.055 * s, W('oak'), a); for (const v of [-1, 1]) { const P = place(k, p, a), q = v * (d / 2 + 0.03 * s); k.beam([P(-w * 0.44, y + 0.12 * s, q), P(w * 0.44, y + h - 0.12 * s, q)], 0.05 * s, 0.13 * s, W('timber')); } };
WORKS.cask = (k, p, s = 1) => { const c = shade(W('oak'), 0.75 + 0.4 * pick(p[0], p[1])), r = (t) => (0.5 + 0.13 * sin(PI * t)) * s, H = 1.44 * s; k.lathe(p, 0, [[0, 0], [r(0) - 0.05 * s, 0], [r(0), 0.02], ...[0.12, 0.3, 0.5, 0.7, 0.88].map((t) => [r(t), t * H]), [r(1), H], [r(1) - 0.055 * s, H], [r(1) - 0.06 * s, H - 0.06 * s], [0, H - 0.06 * s]], c, { n: 32, flute: 0.02, lobes: 16 }); for (const t of [0.05, 0.27, 0.66, 0.89]) k.lathe(p, t * H, [[r(t) + 0.004, 0], [r(t) + 0.024 * s, 0.01], [r(t + 0.055) + 0.024 * s, 0.075 * s], [r(t + 0.055), 0.085 * s]], F('rust'), { n: 24 }); k.lathe(at(p, 1, 0.2 * s), H - 0.06 * s, [[0.06 * s, 0], [0.05 * s, 0.05 * s], [0, 0.05 * s]], W('timber'), { n: 8 }); };
WORKS.coil = (k, p, a, s = 1) => { const Q = []; for (let i = 0; i <= 96; i++) { const t = i / 96, w = a + t * TAU * 4.2, layer = t > 0.6 ? 1 : 0, r = (layer ? 1.14 - (t - 0.6) * 1.3 : 0.55 + t * 1.02) * s, [x, z] = at(p, w, r); Q.push([x, k.y + (0.07 + layer * 0.115 + 0.012 * sin(i)) * s, z]); } const [ex, ez] = at(p, a - 0.4, 1.3 * s), [fx, fz] = at(p, a - 1.1, 2 * s); Q.unshift([fx, k.y + 0.06 * s, fz], [ex, k.y + 0.06 * s, ez]); k.tube(Q, 0.075 * s, ROPE, { n: 6 }); };
WORKS.cable = (k, p, q, y0, y1, drop = 1.2, r = 0.065, col) => { const c = coat(col ?? INK_.tar)[0] === 'iron' ? F('iron') : r < 0.075 ? OLD : ROPE, n = drop ? min(18, max(6, ceil(len(p, q) / 2))) : 1; k.tube(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, [x, z] = lerp(p, q, t); return [x, k.y + y0 + (y1 - y0) * t - 4 * drop * t * (1 - t), z]; }), max(0.022, r * 0.72), c, { n: 5 }); };
WORKS.ribs = (k, p, a, heights, pitch = 3.65) => { // futtocks gone grey as bone, bolted to what is left of the keel
  const t = a + rad(90), C = curve([[0, 0], [1.43, 0.23], [1.98, 0.51], [1.8, 0.76], [0.95, 0.94], [0.22, 1]], 5), far = k.layer === 'surrounds', S = (h) => min(1.25, h / 8.5), on = (i, f) => { const s = S(heights[i]), [u, y] = C[round(f * (C.length - 1))], [x, z] = at(at(p, a, i * pitch), t, u * s); return [x, k.y + y * heights[i], z]; };
  for (const [i, h] of heights.entries()) { const s = S(h), q = at(p, a, i * pitch), r = pick(q[0], q[1]), end = r < 0.3 ? 0.72 + r : 1, m = max(6, round(end * C.length)), path = C.slice(0, m).map(([u, y]) => { const [x, z] = at(q, t, u * s); return [x, k.y + y * h - (y ? 0 : 0.5), z]; }), out = [cos(a), 0, sin(a)], ink = shade(W('bone'), 0.72 + 0.4 * r); k.beam(path, 0.74 * s, 0.62 * s, ink, { up: out, taper: (f) => 1 - 0.55 * f, tone: (f) => 0.62 + 0.5 * f }); k.beam(path.slice(0, ceil(m * 0.42)).map((v) => [v[0] + cos(a) * 0.62 * s, v[1], v[2] + sin(a) * 0.62 * s]), 0.6 * s, 0.4 * s, shade(W('timber'), 1), { up: out, taper: (f) => 1 - 0.4 * f }); if (end < 1) { const e = path.at(-1), b = path.at(-2), d = unit(sub(e, b)); for (let j = 0; j < 4; j++) { const o = add(e, out, (j - 1.5) * 0.12 * s); k.tube([o, add(o, d, (0.25 + 0.6 * pick(j, r)) * s)], (f) => 0.08 * s * (1 - f) + 0.004, ink, { n: 4 }); } }
    if (!far) for (const f of [0.12, 0.3]) { const o = on(i, f); k.lathe([o[0], o[2]], o[1] - k.y, [[0.001, -0.05], [0.09 * s, -0.04], [0.09 * s, 0.04], [0.001, 0.05]], F('rust'), { n: 7 }); }
    // The keel is rigid along its full length. Level the bearing at
    // every frame so the tie between two frames stays below the knee.
    if (!far) k.heavy.push([...q,1.42*s]);
    k.box(q,1.3*s,1.5*s,-.4,.8*s+.3,W('tar'),a);
    if (!i) continue;
    k.box(at(q,a,-pitch/2),pitch+.2,.7,-.3,far?.66:.54,W('timber'),a);
    for (const [f, w, keep] of [[0.36, 0.34, 0.9], [0.47, 0.3, 0.55], [0.62, 0.26, 0.42]]) if (pick(i, f, heights[0]) < keep && min(h, heights[i - 1]) > 4.4) { const A = on(i - 1, f), B2 = on(i, f), o = [cos(t) * 0.3, 0, sin(t) * 0.3], cut = pick(i, f, 9) < 0.3 ? 0.55 : 1.1; k.beam([-0.1, 0.3, 0.7, 1.1].filter((v) => v <= cut || v < 0.4).map((v) => { const c = mix3(A, B2, v); return [c[0] + o[0], c[1] - 0.05 * sin(v * PI), c[2] + o[2]]; }), 0.11, w, shade(W('oak'), 0.7 + 0.4 * pick(i, f))); } }
};

/* ---------- iron ---------- */
const metal = (i, s = 0) => { const r = pick(i, s, 11); return r < 0.35 ? shade(F('rust'), 0.7 + r) : shade(F('iron'), 0.8 + 0.5 * r); };
WORKS.bollard = (k, p, a = 0, s = 1) => {
  const b = 0.62 * s;
  if (k.part.surface === 'wood') {
    // Deck fittings are pinned through an iron plate into the beams.
    k.box(p, 1.62*s, 1.62*s, -.08*s, .19*s, W('tar'), a);
    k.box(p, 1.48*s, 1.48*s, .095*s, .09*s, F('black'), a);
    for (const i of [-1,1]) for (const j of [-1,1]) {
      const q=at(p, a, .585*s*i, .585*s*j);
      rivet(k,k.v(q, .185*s), [0,1,0], .077*s, F('iron'));
    }
  } else {
    k.lump([p[0], k.y, p[1]], [1.05 * s, 0.3 * s, 1 * s], p[0] + p[1], Ch('pale'), { detail: 4, a, flat: 0.75, base: -0.4 });
  }
  k.lathe(p, 0.18 * s, [[0, 0], [b, 0], [b, 0.1 * s], [0.52 * s, 0.17 * s], [0.4 * s, 0.24 * s], [0.355 * s, 0.4 * s], [0.35 * s, 0.7 * s], [0.4 * s, 0.86 * s], [0.56 * s, 0.98 * s], [0.6 * s, 1.08 * s], [0.56 * s, 1.18 * s], [0.4 * s, 1.27 * s], [0, 1.31 * s]], shade(F(pick(p[0]) < 0.55 ? 'rust' : 'iron'), 0.9), { n: 22 }); for (let i = 0; i < 6; i++) k.lathe(at(p, a + (i / 6) * TAU, 0.52 * s), 0.27 * s, [[0.065 * s, 0], [0.06 * s, 0.05 * s], [0, 0.065 * s]], F('rust'), { n: 6 }); if (pick(p[1], 4) < 0.6) for (let i = 0; i < 3; i++) k.tube(Array.from({ length: 16 }, (_, j) => { const t = (j / 16) * TAU, [x, z] = at(p, t, 0.43 * s); return [x, k.y + (0.62 + i * 0.1 + 0.03 * sin(t + i)) * s, z]; }), 0.055 * s, ROPE, { n: 6, closed: true }); };
const links = (k, path, scale, seed) => { // links laid along a line of points, every second one turned
  const L = [0]; for (let i = 1; i < path.length; i++) L.push(L[i - 1] + hypot(...sub(path[i], path[i - 1]))); const all = L.at(-1), n = max(1, round(all / (2.43 * scale))), st = all / n, half = min(1.6 * scale, st * 0.69), on = (d) => { let i = 1; while (i < L.length - 1 && L[i] < d) i++; return mix3(path[i - 1], path[i], (d - L[i - 1]) / (L[i] - L[i - 1] || 1)); };
  for (let i = 0; i < n; i++) { const m = on((i + 0.5) * st), d = unit(sub(on(min(all, (i + 0.95) * st)), on(max(0, (i + 0.05) * st)))), s = unit(cross(d, abs(d[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0])), u = cross(s, d), t = i % 2 ? 1.42 : -0.14, f = add([0, 0, 0].map((_, q) => u[q] * cos(t)), s, sin(t)); k.link(m, d, f, half - 0.02, 0.7 * scale, 0.165 * scale, metal(i, seed), scale > 0.6 ? 8 : 6); }
};
WORKS.chain = (k, p, q, y0, y1, drop = 0, scale = 1) => links(k, Array.from({ length: 25 }, (_, i) => { const t = i / 24, [x, z] = lerp(p, q, t); return [x, k.y + y0 + (y1 - y0) * t - 4 * drop * t * (1 - t), z]; }), scale, p[0]);
WORKS.buriedChain = (k, p, q, crossing) => {
  const a=angle(p,q), d=[cos(a),0,sin(a)], side=[-sin(a),0,cos(a)];
  const n=max(1,round(len(p,q)/2.43));
  for(let i=0;i<n;i++) {
    const [x,z]=lerp(p,q,(i+.5)/n), up=i%2;
    // Cut a common flat bed for the iron. A link that rises with
    // every flake of crust can bend right through its neighbour.
    if(k.part.outline)k.heavy.push([x,z,1.88]);
    if(crossing) {
      const {centre,bearing,half}=crossing;
      if(abs((x-centre[0])*cos(bearing)+(z-centre[1])*sin(bearing))<half+1.6) continue;
    }
    // The haulers have scraped the salt away from the flat links.
    // Keep 2.5 cm of daylight between the irons, with the highest
    // crown below the knee even where the capstan track turns.
    const exposed=k.part.id==='haul-road'||k.part.id==='cable-shoal';
    const ledge=k.part.id==='pawl-ledge';
    // At the broken end the whole outline of each horizontal link
    // must read on the white salt. Leave space under the upright link.
    const lift=ledge ? .085 : exposed ? .048 : 0;
    const band=ledge ? .12 : exposed ? .117 : .106;
    const y=k.y+(up?-.273:-.039)+lift;
    k.link([x,y,z],d,up?side:[0,1,0],1.58,up?.5:.67,band,metal(i,p[0]),8);
    const rim=at([x,z],a,0,(i%3?1:-1)*1.04);
    k.lump(k.v(rim,-.046),[.8+.34*pick(i),.128,.45],i,Ch('salt'),
      {detail:2,a,flat:.5,base:-.2});
  }
};
WORKS.eye = (k, p, a, y, r, band, depth, col, n = 16, start = 0, end = 360) => { const P = place(k, p, a), m = max(n, 20), whole = end - start > 359; k.tube(Array.from({ length: whole ? m : m + 1 }, (_, i) => { const t = rad(start + ((end - start) * i) / m); return P((r - band / 2) * cos(t), y + (r - band / 2) * sin(t)); }), band / 2, coat(col), { n: 10, closed: whole, face: [-sin(a), 0, cos(a)], wide: max(1, depth / band) }); };
WORKS.flukes = (k, p, a, w, h, base = 0.29) => { const P = place(k, p, a); for (const s of [-1, 1]) { const arm = curve([[0, 0.13], [0.29, 0.13], [0.57, 0.205], [0.82, 0.41], [0.95, 0.72], [0.985, 0.97]], 5).map(([u, y]) => P(u * w * s, base + y * h)); k.beam(arm, 0.74, 0.27 * h, F('iron'), { taper: (t) => 1 - 0.62 * t }); const palm = (d) => [[0.66, 0.5], [0.83, 0.43], [1.03, 0.7], [0.99, 1.06], [0.9, 0.92]].map(([u, y]) => P(u * w * s, base + y * h, d)); k.prism(palm(-0.5), palm(0.5), F('rust'), { b: 0.05 }); } k.lathe(p, base - 0.05 * h, [[0, 0], [0.42, 0.05], [0.5, 0.16 * h], [0.36, 0.3 * h], [0, 0.32 * h]], F('iron'), { n: 14 }); };
WORKS.barrel = (k, p, q, y0, y1, r, ornate = true) => { const A = [p[0], k.y + y0, p[1]], Z = [q[0], k.y + y1, q[1]], c = ornate === 'bronze' ? ['brass', [0.2, 0.31, 0.24]] : shade(F('black'), 1.5); k.spindle(A, Z, [[0, -0.09], [0.22 * r, -0.085], [0.3 * r, -0.06], [0.16 * r, -0.035], [0.7 * r, -0.015], [1.1 * r, 0], [1.24 * r, 0.02], [1.24 * r, 0.05], [1.12 * r, 0.06], [1.1 * r, 0.26], [1.18 * r, 0.27], [1.18 * r, 0.3], [1.02 * r, 0.31], [0.94 * r, 0.62], [0.99 * r, 0.63], [0.99 * r, 0.66], [0.88 * r, 0.67], [0.8 * r, 0.92], [0.88 * r, 0.95], [1.08 * r, 0.985], [1 * r, 1], [0.56 * r, 1], [0.54 * r, 0.93], [0, 0.93]], c, { n: ornate ? 20 : 14 }); if (ornate) { const D = sub(Z, A), l = hypot(...D), d = unit(D), side = unit(cross(d, [0, 1, 0])), m = mix3(A, Z, 0.42); k.tube([add(m, side, -1.6 * r), add(m, side, 1.6 * r)], 0.26 * r, c, { n: 10 }); for (const t of [0.285, 0.645]) k.spindle(mix3(A, Z, t - 0.012), mix3(A, Z, t + 0.012), [[1 * r, 0], [1.24 * r, 0.1], [1.24 * r, 0.9], [1 * r, 1]], B(), { n: 20 }); void l; } };
WORKS.pier = (k, p, a = 0) => { // a riveted iron column on a heap of stone. The chain passes through it
  const y = k.layer === 'surrounds' ? -3 : 0, up = a + rad(22.5), oct = (r, h, R, H, c, o) => { const f = (q, Y) => Array.from({ length: 8 }, (_, i) => { const [x, z] = at(p, up + (i / 8) * TAU, q); return [x, k.y + Y, z]; }); k.prism(f(r, h), f(R, h + H), c, o); }, i0 = F('iron'), r0 = F('rust');
  oct(3.1, y, 2.9, 0.42 - y, St('stone'), { b: 0.09 }); oct(2.62, 0.42, 2.5, 0.26, St('wall'), { b: 0.07 }); oct(2.28, 0.68, 2.2, 0.22, r0); oct(2.1, 0.9, 1.62, 1.1, i0); oct(1.82, 2, 1.82, 0.2, r0); oct(1.6, 2.2, 1.24, 4.2, i0); oct(1.52, 6.36, 1.46, 0.24, r0); oct(1.28, 6.6, 1.28, 1.62, shade(i0, 0.8)); oct(1.52, 8.2, 1.42, 0.3, r0); oct(1.3, 8.5, 1.26, 0.7, i0); oct(1.66, 9.2, 1.66, 0.34, r0); oct(1.4, 9.54, 1.34, 0.28, shade(i0, 0.8));
  for (let i = 0; i < 8; i++) { const t = a + (i / 8) * TAU, P = place(k, p, t), v = up + (i / 8) * TAU, Q = place(k, p, v); k.prism([P(1.5, 0.85, -0.13), P(2.32, 0.85, -0.13), P(2.32, 1.2, -0.13), P(1.72, 3.2, -0.13), P(1.45, 3.2, -0.13)], [P(1.5, 0.85, 0.13), P(2.32, 0.85, 0.13), P(2.32, 1.2, 0.13), P(1.72, 3.2, 0.13), P(1.45, 3.2, 0.13)], r0, { b: 0.03 }); k.beam([Q(1.63, 2.2), Q(1.27, 6.4)], 0.2, 0.1, r0, { up: [cos(v), 0, sin(v)] }); // straps over the corners, each with its rivets
    for (let j = 0; j < 9; j++) { const f = (j + 0.5) / 9, o = Q(1.7 - 0.36 * f, 2.2 + 4.2 * f); rivet(k, o, [cos(v), 0, sin(v)], 0.062, i0); } for (const [r, h] of [[2.24, 0.79], [1.84, 2.1], [1.5, 6.48], [1.5, 8.35], [1.64, 9.55]]) for (const w of [-0.24, 0.08, 0.4]) { const s = t + w * 0.9; rivet(k, [p[0] + cos(s) * r * 0.955, k.y + h, p[1] + sin(s) * r * 0.955], [cos(t), 0, sin(t)], 0.055, i0); }
    if (i % 2 === 0) k.tube(Array.from({ length: 22 }, (_, j) => { const w = (j / 22) * TAU; return P(1.38, 7.44 + 0.68 * sin(w), 0.68 * cos(w)); }), 0.15, r0, { n: 8, closed: true, face: [cos(t), 0, sin(t)] }), k.spindle(P(1.24, 7.44), P(1.33, 7.44), [[0, 0], [0.62, 0], [0.62, 1], [0, 1]], F('black'), { n: 16 }); }
};
export function rivet(k, o, d, r, c) { k.spindle(add(o, d, -0.4 * r), add(o, d, 0.7 * r), [[r, 0], [r * 0.9, 0.5], [r * 0.45, 0.92], [0, 1]], c, { n: 6 }); }
WORKS.drum = (k, p, r = 1.75, h = 2.5) => { k.lathe(p, 0, [[0, 0], [r, 0], [r, 0.09 * h], [0.9 * r, 0.13 * h], [0.88 * r, 0.22 * h], [0, 0.22 * h]], F('iron'), { n: 28 }); k.lathe(p, 0.2 * h, [[0.74 * r, 0], [0.6 * r, 0.12 * h], [0.55 * r, 0.3 * h], [0.62 * r, 0.46 * h], [0.8 * r, 0.54 * h]], W('timber'), { n: 24 }); for (let i = 0; i < 8; i++) { const P = place(k, p, (i / 8) * TAU + 0.2); k.beam(curve([P(0.74 * r, 0.2 * h), P(0.66 * r, 0.32 * h), P(0.62 * r, 0.5 * h), P(0.7 * r, 0.66 * h), P(0.84 * r, 0.74 * h)], 3), 0.16 * r, 0.12 * r, W('oak'), { up: [cos((i / 8) * TAU + 0.2), 0, sin((i / 8) * TAU + 0.2)] }); } k.lathe(p, 0.74 * h, [[0, 0], [0.92 * r, 0], [0.95 * r, 0.03 * h], [0.95 * r, 0.14 * h], [0.9 * r, 0.17 * h], [0.5 * r, 0.21 * h], [0.4 * r, 0.27 * h], [0, 0.28 * h]], shade(W('oak'), 0.9), { n: 28 }); k.lathe(p, 0.8 * h, [[0.955 * r, 0], [0.985 * r, 0.01], [0.985 * r, 0.05 * h], [0.95 * r, 0.06 * h]], F('rust'), { n: 28 }); for (let i = 0; i < 6; i++) { const P = place(k, p, (i / 6) * TAU); if (i % 3 !== 1) k.beam([P(0.8 * r, 0.83 * h), P(1.28 * r, 0.84 * h)], 0.13 * r, 0.12 * r, W('oak'), { taper: (t) => 1 - 0.25 * t }); else k.box(at(p, (i / 6) * TAU, 0.95 * r), 0.05, 0.16 * r, 0.8 * h, 0.07 * h, F('black'), (i / 6) * TAU); } for (let i = 0; i < 5; i++) k.tube(Array.from({ length: 24 }, (_, j) => { const t = (j / 24) * TAU, [x, z] = at(p, t, 0.7 * r + 0.03 * i); return [x, k.y + (0.36 + i * 0.035) * h + 0.02 * sin(t), z]; }), 0.045 * r, ROPE, { n: 6, closed: true }); };

/* ---------- rock and shell ---------- */
export function fitStone(p, a, w, d) {
  // A fractured face can overhang a narrow ledge, particularly on
  // the two shoulders. Fit each stone to the oriented footprint used
  // by the walking model before shading its broken faces.
  const ca = cos(a), sa = sin(a);
  return (vertices) => {
    let width = w, depth = d;
    for (const v of vertices) {
      const x = v[0] - p[0], z = v[2] - p[1];
      width = max(width, 2 * abs(x * ca + z * sa));
      depth = max(depth, 2 * abs(z * ca - x * sa));
    }
    if (width === w && depth === d) return;
    for (const v of vertices) {
      const x = v[0] - p[0], z = v[2] - p[1];
      const u = (x * ca + z * sa) * w / width, t = (z * ca - x * sa) * d / depth;
      v[0] = p[0] + u * ca - t * sa;
      v[2] = p[1] + t * ca + u * sa;
    }
  };
}
WORKS.rock = (k, p, a = 0, w = 4, d = 2.5, h = 1.8) => {
  const s = p[0] * 1.3 + p[1], wet = k.part && WORKS.floorOf?.(k) === 'slate';
  const c = wet ? shade(St('wall'), 0.8) : pick(s) < 0.6 ? shade(Ch('pale'), 0.86) : St('stone');
  const fit = h > .5 && k.layer === 'structure' ? fitStone(p, a, w, d) : undefined;
  k.lump(k.v(p, 0), [w * .5, h * 1.12, d * .52], s, c, { detail: 7, a, flat: .86, base: -.25, fit });
  const west = at(p, a, -w * .33, d * .2), east = at(p, a, w * .36, -d * .16);
  k.lump(k.v(west, 0), [w * .24, h * .5, d * .3], s + 4, c, { detail: 5, a: a + .7, base: -.25, fit });
  k.lump(k.v(east, 0), [w * .2, h * .62, d * .28], s + 8, shade(c, .85), { detail: 5, a: a - .5, base: -.25, fit });
  for (let i = 0; i < 5; i++) {
    const t = pick(s, i) * TAU, q = [p[0] + cos(t) * w * .52, p[1] + sin(t) * d * .6], r = .12 + .2 * pick(i, s);
    k.lump(k.v(q, 0), [r, r * .7, r], i + s, c, { detail: 2 });
  }
};
// a shelf of broken salt and rock for something heavy to stand on, level with the floor
WORKS.stand = (k, p, a, r) => { for (let i = 0; i < 9; i++) { const t = (i / 9) * TAU, q = i ? at(p, t + a, r * 0.42) : p, h = 3 + 1.4 * pick(i, p[0]); k.lump([q[0], k.y - h * 0.62, q[1]], [r * (i ? 0.42 : 0.62), h * 0.8, r * (i ? 0.38 : 0.6)], i + p[0], i % 3 ? Ch('salt') : Ch('pale'), { detail: 6, a: t, flat: 0.77, rough: 0.05, base: -0.9 }); } };
WORKS.islet = (k, p, a, size, high) => { // a reef, with the frames of whatever struck it
  const s = p[0] + p[1]; for (let i = 0; i < 9; i++) { const q = at(p, a, (i / 8 - 0.5) * size * 1.6 + 6 * pick(s, i), (pick(i, s) - 0.5) * size * 0.4), r = 5 + 9 * pick(i, s, 3); k.lump([q[0], -0.9, q[1]], [r, high * (0.25 + 0.5 * pick(i, 4, s)), r * 0.6], s + i, i % 3 ? St('wall') : Ch('pale'), { detail: 6, a: a + i, rough: 0.09, base: -0.1 }); }
  WORKS.ribs(k, at(p, a, -size * 0.3, 9), a + 0.3, [4, 6.5, 9, 10.5, 11, 10, 8.4, 6, 4.4].map((h, i) => h * (0.7 + 0.5 * pick(i, s))), 3.4); };
// One valve of a scallop, as a sheet with folds that run from the hinge. at(t, r) says where; t runs across it from -1 to 1, r out from the hinge
export function valve(k, on, { folds = 11, deep = 0.05, rows = 12, inner = N('pearl'), outer = Ch('sand'), blush = INK.pink, thick = 0.05 } = {}) {
  const J = folds * 6, net = (o) => Array.from({ length: rows + 1 }, (_, i) => { const r = 0.04 + 0.96 * (i / rows); return Array.from({ length: J + 1 }, (_, j) => { const t = (j / J) * 2 - 1, w = cos(t * folds * PI); return on(t, r * (1 + 0.035 * w * r * r - 0.05 * t * t * t * t), w * deep * r + o); }); }), A = net(0), Z = net(-thick), mid = [floor(rows / 2), floor(J / 2)], a = A[mid[0]][mid[1]], z = Z[mid[0]][mid[1]], u = sub(A[mid[0] + 1][mid[1]], a), v = sub(A[mid[0]][mid[1] + 1], a), way = dot(cross(u, v), sub(a, z)) > 0;
  const band = (r, c, w) => { const q = 0.5 + 0.5 * sin(r * 34 + c); return (0.78 + 0.3 * r) * (0.9 + 0.12 * w) * (0.93 + 0.1 * q); }; k.sheet(A, inner, { flip: !way, tone: (r, t) => band(r, 0, cos((t * 2 - 1) * folds * PI)) }); k.sheet(Z, outer, { flip: way, tone: (r, t) => 0.55 + 0.5 * r + 0.16 * cos((t * 2 - 1) * folds * PI) }); const rim = A.at(-1).map((p, j) => [p, Z.at(-1)[j]]); k.sheet(rim, [inner[0], blush], { both: true }); for (const e of [0, J]) k.sheet(A.map((r, i) => [r[e], Z[i][e]]), outer, { both: true });
}
export function pearl(k, o, r, c = N('pearl')) { k.sheet(Array.from({ length: 11 }, (_, i) => { const t = PI * (i / 10), s = max(0.002, sin(t)); return Array.from({ length: 18 }, (_, j) => { const w = (j / 18) * TAU; return [o[0] + r * s * cos(w), o[1] - r * cos(t), o[2] + r * s * sin(w)]; }); }), c, { around: true }); }
// a clam that lies open at p, its hinge at the back
export function shell(k, p, a = 0, s = 1, y = 0, { gem = s > 0.5, gape = 1 } = {}) {
  const P = (u, h, v) => { const [x, z] = at(p, a, u * s, v * s); return [x, k.y + y + h * s, z]; }, big = s > 0.5, o = big ? { folds: 11, rows: 12 } : { folds: 7, rows: 5, deep: 0.05 }, half = 1.3;
  valve(k, (t, r, e) => { const w = t * half, b = 1 - (r - 0.55) ** 2 * 1.4; return P(2.8 * r * sin(w), 0.16 + 0.62 * r * r - 0.12 * b * (1 - t * t) + e, -1.6 + 3.5 * r * cos(w)); }, { ...o, blush: INK.pink }); valve(k, (t, r, e) => { const w = t * half, f = r * cos(w), arch = 0.75 * r * r * (1 - 0.6 * t * t); return P(2.8 * r * sin(w), 0.24 + f * 2.9 * gape + 0.1 - e * 0.4, -1.62 - 0.35 * f + 0.4 * arch * f + e + f * f * 0.5); }, { ...o, blush: INK.teal });
  k.lump(P(0, 0.05, -1.55), [0.75 * s, 0.4 * s, 0.4 * s], 3, Ch('sand'), { detail: 3, a, base: -0.6 }); if (gem) { k.lathe(at(p, a, 0, 0.35 * s), y + 0.2 * s, [[0.95 * s, 0], [0.8 * s, 0.18 * s], [0.5 * s, 0.22 * s], [0, 0.16 * s]], ['nacre', [0.5, 0.3, 0.32]], { n: 18 }); pearl(k, P(0, 0.86, 0.35), 0.62 * s); }
}
WORKS.shell = (k, p, a = 0, s = 1) => { shell(k, p, a, s); for (let i = 0; i < 4; i++) { const q = at(p, pick(i, s) * TAU, (2.9 + pick(i, p[0])) * s); k.lump([q[0], k.y, q[1]], [0.3 * s, 0.2 * s, 0.26 * s], i, Ch('sand'), { detail: 2 }); } };
void ceil; void floor;
