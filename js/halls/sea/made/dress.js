// The last touches to a room, and the light that lies over a whole level once everything in it stands.
import './shore.js';
import './parts.js';
import './ships.js';
import './timber.js';
import './reef.js';
import './stores.js';
import './grand.js';
import './battery.js';
import './bearings.js';
import './shipyard.js';
import './mooring-works.js';
import './anchor-lights.js';
import './capstan-iron.js';
import './storm-masonry.js';
import './nacre-court.js';
import './diving-gear.js';
import './flagship.js';
import { scenes } from './scenes.js';
import { layGlow } from '../../choir/light.js';

import { bulwark, fence, rubble } from './heroes.js';
import { drift, floorOf } from './shore.js';
import { flats, hills } from './flats.js';
import { strew } from './strew.js';
import { saltPool } from './pools.js';
import { furnish, litter, reserved, wreckage } from './debris.js';
import { len, lerp } from '../../cathedral/blocks.js';
import { pick } from './bench.js';

// How each level lies in the sea: how much of what is round it is dry, and how far the banks keep off
const LIE = {
  'high-water': { cover: 0.2, moat: 9 }, 'behind-the-veil': { cover: 0.24, moat: 8 }, 'pearl-divers': { cover: 0.5 }, 'admiralty-pier': { cover: 0.42 }, breakwater: { cover: 0.5 },
};
// An irregular mineral edge stands above the wash. Leave it off
// deck boards and keep the whole lip off landings and solid fittings.
function puddles(k) {
  const {lay, sea, laid} = k.c, p = k.part, kind = floorOf(k);
  if (!sea?.pool || k.y > .6 || p.surface === 'wood' || k.masonry ||
    kind === 'slate' || kind === 'salt' || kind === 'rings') return;
  const edges = lay.edges.filter(e => e.source.item?.id === p.id), keep = reserved(k);
  const near = (q,r) => ([x,z,m]) => len(q,[x,z]) < r + m + .24;
  let n = 0;
  for (let i=0; i<48 && n<4 && edges.length; i++) {
    const {a,b,n:inward} = edges[Math.floor(pick(p.x,i,p.z)*edges.length)];
    const d = 3.4 + 5 * pick(i,p.x), t = i < 22 ? .5 : .14+.72*pick(i,23,p.x);
    const x = a.x+(b.x-a.x)*t+inward.x*d, z = a.y+(b.y-a.y)*t+inward.y*d;
    const r = 1.7 + 1.6 * pick(p.z,i), radius = 1.5*r, q = [x,z];
    if (keep(q,radius) || k.heavy.some(near(q,radius)) || laid.some(near(q,radius))) continue;
    if (lay.shapeOf(x,z)?.id !== p.id || d < radius+.2) continue;
    let inside = true;
    for (let j=0;j<12;j++) {
      const a = j*Math.PI/6;
      if (lay.shapeOf(x+radius*Math.cos(a),z+radius*Math.sin(a))?.id !== p.id) {
        inside = false;
        break;
      }
    }
    if (!inside) continue;
    saltPool(k, x, z, radius, r*.85, pick(i,5)*3, k.y+.05);
    n++;
  }
}
// Where the sea comes over the edge of a paved floor it leaves its foam, thick at the parapet and gone within a few strides
function wash(k) {
  const E = k.c.lay.edges.filter((e) => e.source.item?.id === k.part.id);
  for (const e of E) { const L = len([e.a.x, e.a.y], [e.b.x, e.b.y]), n = Math.max(1, Math.round(L / 1.4)), m = 6; if (L < 0.6) continue;
    k.sheet(Array.from({ length: n + 1 }, (_, i) => { const x = e.a.x + ((e.b.x - e.a.x) * i) / n, z = e.a.y + ((e.b.y - e.a.y) * i) / n, w = 5 + 16 * Math.max(0, drift(x * 0.11, z * 0.11, 31) - 0.33); return Array.from({ length: m + 1 }, (_, j) => [x + e.n.x * w * (j / m), k.y + 0.065, z + e.n.y * w * (j / m)]); }), ['froth', [1, 1, 1]], { both: false, flip: false, uv: (i, j, q) => [q[0] / 5.2, q[2] / 5.2], tone: (u, v, q) => 1.05 * (1 - v) ** 0.7 * Math.min(1, 0.62 + 0.9 * drift(q[0] * 0.3, q[2] * 0.3, 5)) }); }
}
const kindOf = (k) => floorOf(k);
export function dress(k) {
  k.layer = 'structure';
  puddles(k); if (floorOf(k) === 'slate') wash(k);
  const p = k.part, { lay } = k.c, slate = floorOf(k) === 'slate', timber = p.surface === 'wood';
  const deck = !slate && timber, chief = p.boss || p.id === lay.port?.main;
  if (slate) p.surface = 'stone';
  const E = lay.edges.filter(e => e.source.item?.id === p.id)
    .map(e => ({ a: [e.a.x, e.a.y], b: [e.b.x, e.b.y], n: e.n, cliff: e.cliff }));
  k.layer = 'structure';
  if (!slate && !deck && kindOf(k) !== 'rings') strew(k, E);
  // The fixed work includes the authored rails, bollards and gun carriages.
  // Beds of loose boards reach under a wall and need no opening in it.
  const fixed = [...k.heavy.filter(q => !k.boardBeds?.includes(q)), ...(k.fittings ?? [])];
  if (E.length) { litter(k, E); furnish(k, E, kindOf(k)); }
  if (!slate && !deck && (k.y > 0.6 || k.masonry)) return;
  k.layer = 'structure';

  // The plan has already cut the mouths of the gangways out of these
  // edges. Preserve the breaks in the original runs and skip the battery.
  const runs = [];
  for (const e of E) {
    if (e.cliff || k.railBuilt?.(e) || len(e.a, e.b) < .001) continue;
    const r = runs.at(-1);
    if (r && len(r.at(-1).b, e.a) < .001) r.push(e);
    else runs.push([e]);
  }

  const ways = lay.B.filter(b => lay.P[b.a] === p || lay.P[b.b] === p);
  for (const [index, run] of runs.entries()) {
    // Lay out the uninterrupted lengths before the damage. Cut away the
    // footprint of each fitting plus room for the end post or quoin.
    let L = 0;
    const lengths = [];
    for (const { a, b, n } of run) {
      const l = len(a, b), tx = (b[0]-a[0])/l, tz = (b[1]-a[1])/l, cuts = [];
      for (const [x, z, r] of fixed) {
        const dx = x - a[0], dz = z - a[1], side = dx*n.x + dz*n.y;
        const reach = (r + .43) ** 2 - side*side;
        if (reach <= 0) continue;
        const u = dx*tx + dz*tz, w = Math.sqrt(reach);
        if (u + w > 0 && u - w < l) cuts.push([u - w, u + w]);
      }
      // At a grazing approach the point on the edge can be clear while
      // the end of a cap still touches the bridge. Allow for both widths
      // (.43 m at a mitre and .27 m of bridge coping) in the road's axes.
      for (const way of ways) {
        const [x, z] = way.d, u = a[0]-way.A[0], v = a[1]-way.A[1];
        let from = 0, to = l;
        for (const [s, rate, lo, hi] of [
          [u*x + v*z, tx*x + tz*z, -.7, way.L + .7],
          [v*x - u*z, tz*x - tx*z, -way.w - .7, way.w + .7],
        ]) {
          if (Math.abs(rate) < 1e-8) {
            if (s < lo || s > hi) to = 0;
          } else {
            const left = (lo-s)/rate, right = (hi-s)/rate;
            from = Math.max(from, Math.min(left, right));
            to = Math.min(to, Math.max(left, right));
          }
        }
        if (to > from) cuts.push([from, to]);
      }
      let start = 0;
      cuts.sort((a, b) => a[0] - b[0]);
      for (const [end, next] of [...cuts, [l, l]]) {
        if (end > start) lengths.push({ a, b, n, l, origin: L, from: L + start, to: L + end });
        start = Math.max(start, next);
      }
      L += l;
    }

    // Distance chooses the broken stretches, never the chord of a wall.
    // Keep every intervening corner, including the facets of round rooms.
    for (let d = 1.6, i = 0; d < L - 3; i++) {
      const s = pick(p.x + i, p.z, d), l = Math.min(L - 1.4 - d, 3.6 + 6.5 * pick(i, p.x, 2));
      const keep = deck ? p.boss || s < .45 : s < (chief ? .92 : .74);
      if (keep && l > 2) {
        const build = deck ? bulwark : slate || s >= .3 ? rubble : fence;
        const paths = [];
        for (const e of lengths) {
          const u = Math.max(e.from, d), v = Math.min(e.to, d + l);
          if (v - u < .55) continue;
          const at = t => lerp(e.a, e.b, (t - e.origin) / e.l);
          const part = { a: at(u), b: at(v), n: e.n };
          const path = paths.at(-1);
          if (path && len(path.at(-1).b, part.a) < .001) path.push(part);
          else paths.push([part]);
        }
        for (const path of paths) build(k, path, { seed: s*99 + index, chief, slate, timber });
      }
      d += l + (chief && deck ? .5 : 1) + (chief ? (deck ? 1 : 2.2) : 5) * pick(i, p.z, 3);
    }
  }
}
// k: a bench for what is outside the level
export function around(k) { const { slug, number } = k.c.lay.port, seed = Number(number); k.layer = 'surrounds'; flats(k, { seed, ...LIE[slug] }); hills(k, { seed }); scenes(k); k.layer = 'debris'; wreckage(k, slug === 'high-water' ? 0.4 : 1); }
export function alight(c) { c.relief?.settle(); layGlow(c.w, { ruby: [], fire: c.fires }); }
