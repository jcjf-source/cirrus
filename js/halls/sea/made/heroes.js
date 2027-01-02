// The carved and gilded things of the fleet, and the fences and broken walls along the edges of the pans.
import { TAU } from '../../../gfx.js';
import { at, len, lerp } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { cross, mix3, pick, sub, unit } from './bench.js';
import { B, Ch, F, St, W, curve, pearl, place, shade } from './parts.js';
import { drift } from './shore.js';

const { sin, cos, max, min, abs, round, PI } = Math;
const GOLD = B(), DULL = B('aged');
// a body bent through points: [x, y, z, half its width, half its height]
export function body(k, P, c, { n = 14, per = 5, tone, ridge = 0, side } = {}) { const Q = curve(P, per), m = Q.length, rows = Q.map((p, i) => { const d = unit(sub(Q[min(m - 1, i + 1)].slice(0, 3), Q[max(0, i - 1)].slice(0, 3))), s = side ?? unit(cross([0, 1, 0], d)), u = cross(d, s); return Array.from({ length: n }, (_, j) => { const t = (j / n) * TAU, r = 1 + ridge * max(0, cos(t - PI / 2)) ** 6, a = cos(t) * p[3], b = sin(t) * p[4] * r; return [0, 1, 2].map((q) => p[q] + s[q] * a + u[q] * b); }); }); k.sheet(rows, c, { around: true, along: true, tone }); return Q; }
const inlay = (t, v) => 0.62 + 0.5 * abs(sin(v * TAU * 2)) * (0.8 + 0.2 * sin(t * 60));

// A serpent with the head of a horse: arched neck, mane in curling locks, fins, and a coil that breaks the water behind it
WORKS.seaHorse = (k, p, a, s) => {
  const P0 = place(k, p, a), P = (u, y, v = 0) => P0(u * s, y * s, v * s), side = [-sin(a), 0, cos(a)], b = (L, c, o) => body(k, L.map(([u, y, v, w, h]) => [...P(u, y, v), w * s, h * s]), c, { side, ...o });
  b([[-4.4, -1.2, 0, 0.9, 0.9], [-3.3, 0.4, 0, 1, 1.1], [-2.4, 2.1, 0, 0.92, 1.1], [-2.0, 3.8, 0, 0.8, 1], [-1.5, 5.2, 0, 0.66, 0.85], [-0.6, 6.05, 0, 0.55, 0.72], [0.25, 5.9, 0, 0.5, 0.62]], GOLD, { n: 18, tone: (t, v) => inlay(t, v) });
  b([[-0.5, 6.15, 0, 0.42, 0.45], [0.35, 5.95, 0, 0.5, 0.62], [1.1, 5.35, 0, 0.42, 0.5], [1.85, 4.65, 0, 0.3, 0.36], [2.3, 4.3, 0, 0.32, 0.3], [2.48, 4.12, 0, 0.12, 0.12]], GOLD, { n: 16 }); b([[0.3, 5.3, 0, 0.26, 0.24], [1.0, 4.65, 0, 0.24, 0.2], [1.7, 4.1, 0, 0.2, 0.16], [2.0, 3.95, 0, 0.06, 0.06]], DULL);
  for (let i = 0; i < 9; i++) { const t = i / 8, u = -3.7 + 3.4 * t - 0.5 * sin(t * PI), y = 1.4 + 5.2 * Math.sqrt(t) * (1 - 0.12 * t); b([[u + 0.3, y, 0, 0.2, 0.34], [u - 0.45, y + 0.5, 0.15 * (i % 2 ? 1 : -1), 0.18, 0.32], [u - 1.1, y + 0.35, 0.3 * (i % 2 ? 1 : -1), 0.12, 0.22], [u - 1.35, y - 0.15, 0.3 * (i % 2 ? 1 : -1), 0.04, 0.06]], i % 2 ? DULL : GOLD, { n: 9, per: 4 }); } // the mane
  for (const v of [-1, 1]) { pearl(k, P(0.62, 5.72, 0.42 * v), 0.13 * s, F('black')); b([[-0.35, 6.4, 0.25 * v, 0.1, 0.16], [-0.5, 7.0, 0.36 * v, 0.1, 0.14], [-0.42, 7.5, 0.4 * v, 0.02, 0.03]], GOLD, { n: 8 }); for (let i = 0; i < 6; i++) { const t = -0.3 + i * 0.32; k.beam([P(-2.7, 1.6, 0.8 * v), P(-2.7 - 1.7 * cos(t) - 0.4, 1.6 + 2 * sin(t), (1.2 + 0.7 * cos(t * 2)) * v)], 0.34 * s, 0.08 * s, i % 2 ? GOLD : DULL, { up: side, taper: (q) => 1 - 0.6 * q }); } } // ears, eyes, fins
  for (const [u, h, r] of [[-6.6, 1.5, 0.75], [-9.3, 0.9, 0.5]]) body(k, Array.from({ length: 9 }, (_, i) => { const t = (i / 8) * PI; return [...P(u + 1.35 * cos(t), -0.7 + h * 1.3 * sin(t), 0.3 * sin(i)), r * s, r * s]; }), GOLD, { side, tone: inlay, per: 3 }); k.tube(curve([P(0.9, 5.95, 0.5), P(0.2, 5.0, 0.62), P(-0.9, 4.9, 0.8), P(-1.6, 4.4, 0.85)], 4), 0.05 * s, F('rust'), { n: 5 });
  (k.c.wet ??= []).push([...p, 6 * s]);
};
// A winged lady from under a bowsprit, up to her waist in the salt
WORKS.wingedBust = (k, p, a, s) => {
  const P0 = place(k, p, a), P = (u, y, v = 0) => P0(u * s, y * s, v * s), side = [cos(a), 0, sin(a)], b = (L, c, o) => body(k, L.map(([u, y, v, w, h]) => [...P(u, y, v), w * s, h * s]), c, { side, n: 18, ...o });
  b([[0, -0.8, -0.2, 2.2, 1.9], [0, 0.4, -0.1, 1.75, 1.5], [0, 1.6, 0, 1.05, 0.85], [0, 2.6, 0.12, 1.05, 0.82], [0, 3.35, 0.22, 1.18, 0.85], [0, 3.9, 0.1, 1.0, 0.62], [0, 4.25, 0, 0.42, 0.4], [0, 4.7, 0.05, 0.36, 0.36]], GOLD, { tone: (t, v) => (t < 0.45 ? 0.55 + 0.6 * abs(sin(v * TAU * 7)) : 1) }); // the folds of her dress
  b([[0, 4.5, 0.1, 0.2, 0.2], [0, 4.75, 0.14, 0.5, 0.52], [0, 5.25, 0.1, 0.58, 0.64], [0, 5.75, 0, 0.5, 0.56], [0, 6.05, -0.05, 0.1, 0.1]], GOLD); b([[0, 5.05, 0.6, 0.02, 0.02], [0, 5.2, 0.72, 0.08, 0.09], [0, 5.42, 0.62, 0.05, 0.05]], GOLD, { n: 7, per: 3 });
  for (const v of [-1, 1]) {
    b([[0.45 * v, 3.35, 0.72, 0.05, 0.05], [0.45 * v, 3.2, 0.85, 0.34, 0.3], [0.45 * v, 2.85, 0.75, 0.3, 0.26], [0.45 * v, 2.6, 0.6, 0.05, 0.05]], GOLD, { n: 10, per: 3 }); b([[0.95 * v, 3.75, 0.05, 0.34, 0.34], [1.5 * v, 3.0, 0.35, 0.28, 0.28], [1.45 * v, 2.25, 0.95, 0.22, 0.22], [0.7 * v, 2.35, 1.35, 0.17, 0.17], [0.25 * v, 2.6, 1.4, 0.13, 0.13]], GOLD, { side: undefined, n: 10 });
    for (let j = 0; j < 7; j++) b([[0.2 * v, 5.9 - j * 0.08, -0.3, 0.16, 0.18], [(0.55 + 0.05 * j) * v, 5.4 - j * 0.12, -0.4, 0.17, 0.2], [(0.7 + 0.12 * sin(j * 2)) * v, 4.5 - j * 0.2, -0.55, 0.14, 0.18], [(0.95 + 0.2 * sin(j * 3)) * v, 3.7 - j * 0.22, -0.6, 0.04, 0.05]], j % 2 ? DULL : GOLD, { n: 7, per: 4 }); // hair
    b([[0.5 * v, 3.5, -0.6, 0.3, 0.35], [2.0 * v, 5.0, -0.95, 0.34, 0.4], [3.9 * v, 6.1, -1.15, 0.26, 0.32], [5.6 * v, 6.3, -1.2, 0.1, 0.12]], GOLD, { side: undefined, n: 10 }); for (const [n0, l0, c, o] of [[13, 3.2, GOLD, 0], [11, 1.9, DULL, 0.13], [9, 1.05, GOLD, 0.24]]) for (let i = 0; i < n0; i++) { const t = i / (n0 - 1), r = mix3([0.7, 3.8, 0], [5.6, 6.3, 0], t), y = r[1] + 0.55 * sin(t * PI), l = l0 * (1.05 - 0.35 * abs(t - 0.45)), f = -1.35 + 1.05 * t, e = [r[0] + cos(f) * l, y + sin(f) * l]; k.beam(curve([P(r[0] * v, y, -1 + o), P(((r[0] + e[0]) / 2 + 0.08) * v, (y + e[1]) / 2, -0.94 + o), P(e[0] * v, e[1], -1.1 + o)], 3), 0.09 * s, 0.5 * s, shade(c, 0.8 + 0.4 * pick(i, l0)), { up: [cos(a) * v, 0.25, sin(a) * v], taper: (q) => 0.75 + 0.5 * sin(q * PI) - 0.5 * q * q }); } // feathers, in three rows
  }
  k.tube(Array.from({ length: 30 }, (_, i) => P(1.15 * cos((i / 30) * TAU), 5.6 + 1.15 * sin((i / 30) * TAU), -0.55)), 0.075 * s, GOLD, { n: 7, closed: true }); for (let i = 0; i < 16; i++) { const t = (i / 16) * TAU; k.beam([P(1.2 * cos(t), 5.6 + 1.2 * sin(t), -0.55), P(1.55 * cos(t), 5.6 + 1.55 * sin(t), -0.55)], 0.1 * s, 0.1 * s, GOLD, { up: [-sin(a), 0, cos(a)], taper: (q) => 1 - 0.8 * q }); }
  k.lump(P(0, 0, 0), [2.9 * s, 0.7 * s, 2.5 * s], 7, Ch('pale'), { detail: 6, base: -0.3 });
};

/* ---------- along the edges of a pan ---------- */
// One station on each corner and at the ends, with evenly spaced posts
// between. The two offsets at a turn intersect on its bisector. Thus both
// runs use the same cut for a cap or a course of stone, even on the curves.
// The whole balustrade (including hardware) fits in the plan's .32 m rim.
function stations(path, spacing = Infinity) {
  const joints = [];
  for (const { a, b, n } of path) {
    const count = max(1, round(len(a, b) / spacing));
    for (let i = 0; i < count; i++) joints.push({ p: lerp(a, b, i/count), n });
  }
  const last = path.at(-1);
  joints.push({ p: last.b, n: last.n });
  for (const [i, q] of joints.entries()) {
    const { p, n } = q, prev = joints[i-1], m = prev?.n ?? n;
    const x = m.x + n.x, z = m.y + n.y, width = Math.hypot(x, z);
    const reflex = prev && (p[0]-prev.p[0])*n.x + (p[1]-prev.p[1])*n.y > .0001;
    // On a return into the floor the closest point is the corner itself.
    // Splay the joint there and limit the outer horn at a sharp prow.
    const mitre = min(Math.SQRT2, 2 / (width || 2));
    q.angle = Math.atan2(-x, z);
    q.side = v => at(p, q.angle, 0, v > 0 && reflex ? v : v*mitre);
    q.end = !i || i === joints.length - 1 || width < 1.98;
    q.low = min(m.y, n.y) < -.35;
  }
  return joints;
}

// Wrought straps with a bolt head on the walker's side.
function strap(k, p, a, w, y, metal, pin) {
  k.box(p, w, w, y - .045, .09, metal, a);
  const face = v => k.v(at(p, a, 0, w/2 + v), y);
  k.spindle(face(-.009), face(.032), [[.041,0],[.041,.66],[.028,1],[0,1]], pin, { n: 6 });
}

// Broken hurdle on a bank of salt. A post may cant along the rail.
// Even a snapped board has one end fast in a mortise.
export function fence(k, path, { seed }) {
  const posts = stations(path, 2.45);
  for (const [i, q] of posts.entries()) {
    const { p, angle: a } = q, r = pick(i, seed, 1), w = .235 + .062*pick(i, seed, 2);
    const h = q.low ? .45 + .1*r : .82 + .48*r, lean = q.end ? 0 : .17*(pick(i, seed, 3) - .5);
    const corners = [[-1,-1],[1,-1],[1,1],[-1,1]];
    const foot = corners.map(([u,v]) => k.v(at(p, a, u*w/2, v*w/2), -.38));
    const head = corners.map(([u,v]) => k.v(at(p, a, u*w*.45 + lean, v*w*.45), h + u*.036));
    k.prism(foot, head, shade(W('timber'), .76 + .5*r), { b: .022 });
    const seat = f => at(p, a, lean*(h*f + .38)/(h + .38));
    q.rail = f => k.v(seat(f), h*f);
    if (q.end || r > .58) strap(k, seat(.79), a, w + .019, .79*h, F('black'), F('rust'));
  }
  for (let i = 1; i < posts.length; i++) {
    const a = posts[i-1], b = posts[i], low = a.low || b.low;
    for (const f of low ? [.79,.5] : [.79,.5,.22]) {
      const r = pick(i, f, seed);
      if (r < .2 && f !== .79) continue;
      const from = a.rail(f), to = b.rail(f), broken = r < .34;
      const end = broken ? mix3(from, to, .42 + .33*pick(i, seed, f)) : to;
      if (broken) end[1] -= low ? .05 : .17;
      k.beam([from, end], .09, low ? .104 : .17,
        shade(W(r > .7 ? 'oak' : 'timber'), .75 + .5*r), { taper: t => broken ? 1 - .47*t : 1 });
    }
  }
}

// Storm boards fit between the uprights, leaving scuppers over the
// coping and the heads of the wharf piles. The cap turns on the post.
export function bulwark(k, path, { seed, chief }) {
  const posts = stations(path, 1.65);
  for (const q of posts) q.h = q.low ? .48 : chief ? (q.n.y > .35 ? 2.2 : 1.9) : 1.2;
  for (const [i, q] of posts.entries()) {
    const { p, angle: a } = q, r = pick(i, seed), w = .3 + .03*r;
    const h = min(q.h, max(posts[i-1]?.h ?? 0, posts[i+1]?.h ?? 0));
    // Tenon through the coping into the edge beam, even at a joint.
    k.box(p, w, w, -.16, h + .18, shade(W('timber'), .72 + .4*r), a);
    if (q.end) k.box(p, w + .052, w + .052, .136, .13, F('black'), a);
    if (q.end || r > .54) strap(k, p, a, w + .038, h - .075, F('black'), chief ? GOLD : DULL);
  }
  for (let i = 1; i < posts.length; i++) {
    const a = posts[i-1], b = posts[i], h = min(a.h, b.h);
    const rows = max(1, round((h - .404)/.285)), damaged = drift(i*.72, seed, 3);
    const step = (h - .404)/rows;
    for (let j = 0; j < rows; j++) {
      const r = pick(i, j, seed);
      if (j && r < damaged * .55) continue;
      const p = k.v(a.p, .404 + (j+.5)*step), q = k.v(b.p, .404 + (j+.5)*step);
      const torn = j && r < damaged * .8;
      const colour = shade(W(r > .6 ? 'oak' : 'timber'), .68 + .45*pick(j, seed, i));
      k.beam([p, torn ? mix3(p, q, .43 + .31*r) : q], .124, step - .022, colour,
        { taper: t => torn ? 1 - .56*t : 1 });
    }
    if (damaged < .69 || rows === 1) {
      const w = .213 + .018*h, gap = .008 / len(a.p, b.p);
      const strip = (u, v) => [lerp(a.side(u), b.side(u), gap), lerp(b.side(u), a.side(u), gap),
        lerp(b.side(v), a.side(v), gap), lerp(a.side(v), b.side(v), gap)];
      k.slab(strip(-w, w), h, .094 + .043*h, shade(W('oak'), .81 + .22*pick(i, seed, 7)));
      if (chief && h > 1) k.slab(strip(w-.008, w+.014), h+.046, .043, DULL);
    }
  }
}

// Rough bonded courses. Use the existing coping as the bed on high quays,
// and bury the foot of the lowest course in the crust on a salt pan.
export function rubble(k, path, { seed, chief, slate, timber }) {
  const joints = stations(path), bed = slate ? (timber ? .19 : .26) : -.074;
  const length = path.reduce((s, e) => s + len(e.a, e.b), 0);
  let start = 0;
  for (let i = 1; i < joints.length; i++) {
    const a = joints[i-1], b = joints[i], { p, n } = a, l = len(p, b.p);
    const dx = (b.p[0]-p[0])/l, dz = (b.p[1]-p[1])/l;
    const point = (s, v, gap) => {
      const q = s === 0 ? a.side(v) : s === l ? b.side(v) : [p[0]+s*dx+v*n.x, p[1]+s*dz+v*n.y];
      return [q[0]+gap*dx, q[1]+gap*dz];
    };
    const high = n.y < -.35 ? .55 : chief ? 1.4 : slate ? 1.04 : .88;
    const courses = [];
    for (let c = 0; c < 5; c++) {
      const y = bed + .26*c;
      if (y + .2 > high) break;
      const count = max(1, round(l / (.69 + .14*pick(seed, c, i))));
      const row = [], support = courses.at(-1);
      let x = 0;
      for (let j = 1; j <= count; j++) {
        const r = pick(i*17+j, c, seed), u = x;
        x = j === count ? l : l*(j + (c%2 ? .16 : -.16) + .19*(r-.5))/count;
        const t = start + (u+x)/2, fade = min(1, .36 + .48*min(t, length-t));
        const top = bed + (high-bed)*fade*(.57 + .65*drift(t*.58, seed, 6));
        if (c && y + .115 > top) continue;
        // A displaced header may bridge a joint, but needs a real bed.
        if (support && support.reduce((s, q) => s + max(0, min(x, q.x) - max(u, q.u)), 0) < .68*(x-u)) continue;
        row.push({ u, x, r, j });
      }
      if (!row.length) break;
      courses.push(row);
    }
    for (const [c, row] of courses.entries()) {
      const y = bed + .26*c;
      for (const { u, x, r, j } of row) {
        const width = min(.276 - c*.015, l*.38), inside = width + .022*r, outside = width + .024*pick(j, i, seed);
        const P = [point(u,-outside,.009), point(x,-outside,-.009), point(x,inside,-.009), point(u,inside,.009)];
        // A spalled arris on the exposed face, with intact bearing surfaces.
        if (r < .35) P.splice(3, 1, lerp(P[3],P[2],.18), lerp(P[3],P[0],.24));
        const ink = pick(c, i*11+j, seed) < .31 ? Ch('pale') : St(slate ? 'wall' : 'stone');
        const colour = shade(ink, .78 + .39*r);
        const covered = courses[c+1]?.some(q => q.u < x && q.x > u);
        if (covered) {
          k.slab(P, y, .26, colour);
          continue;
        }
        // Only exposed stones can slope or be broken down to a stump.
        // The loose chip rests on that stump, even above deep water.
        const centre = point((u+x)/2, 0, 0);
        if (r < .36) {
          const size = min(.15, .19*(x-u));
          k.slab(P, y, .16, colour);
          k.lump(k.v(centre, y + .16 + size*.33), [size*1.18, size*.8, size], seed + i + j,
            r < .17 ? Ch('pale') : colour, { detail: 2, a: r*TAU, base: -.53 });
        } else {
          const slope = .1*(pick(c, j, seed)-.5);
          k.prism(P.map(q => k.v(q, y)), P.map(q => {
            const v = lerp(q, centre, .08);
            return k.v(v, y + .18 + .09*r + slope*((v[0]-centre[0])*dx + (v[1]-centre[1])*dz));
          }), colour);
        }
      }
    }
    start += l;
  }
}
