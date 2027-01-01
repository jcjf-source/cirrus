// The playable crown of High Water is a granite seawall. Cut the
// masonry at the exposed edges of the walk, including the angled
// junctions at both ends. Nothing projects into the next landing.
import { angle, at, box2, len } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { pick } from './bench.js';
import { F, St, lantern, shade } from './parts.js';

const wet = ['slate', [.18, .23, .24]], foot = ['stone', [.105, .142, .14]];
const { abs, ceil, max, min, round } = Math;

function pier(k, pos, a, t, h, top, light) {
  // A broad toe below the tide line narrows to a square stone cap.
  const base = k.c.water - 1.25, neck = h - 1.47;
  k.slab(box2(pos(t, 2.07), 3.46, 5.24, a), base, neck - base, wet,
    box2(pos(t, .93), 2.37, 2.82, a));
  k.box(pos(t, 1.8), 3.54, 5, .28, .48, foot, a);
  k.box(pos(t, 1.27), 2.96, 3.69, neck - 1.15, .32, wet, a);
  k.box(pos(t, .99), 2.55, 2.95, neck - .03, .45, St('wall'), a);
  const post = pos(t, .74);
  k.box(post, 1.88, 1.98, neck + .4, top + 1.1, St('wall'), a);
  k.box(post, 2.19, 2.28, h - .2, .46, wet, a);
  k.box(post, 2.03, 2.08, h + top, .26, St('stone'), a);
  k.box(post, 1.78, 1.81, h + top + .26, .15, wet, a);
  if (light) {
    k.drum(post, .43, h + top + .41, .34, F('black'), 10, .33);
    lantern(k, k.v(post, h + top + .75), 1.25, { a, strength: .78 });
  }
}

function crown(k, pos, a, lo, hi, y, windward) {
  const span = hi - lo, bays = max(1, round(span / 13));
  const centre = (lo + hi) / 2;
  // Each course stands a little farther out than the one above it.
  // The pale mortar and tall headers disappear into dark wet stone.
  const courses = ceil((y + .7) / 1.04);
  for (let j = 0; j < courses; j++) {
    const d = (y + .7) / courses, base = -.9 + j * d;
    const face = 1.91 - 1.63 * j / (courses - 1);
    const middle = pos(centre, face);
    WORKS.ashlar(k, middle, a, span, 1.54, base, d, j, 1.45);
  }
  k.box(pos(centre, .61), span, 1.7, y - .53, .51, wet, a);
  // The windward side retains broken shoulders. The lee side
  // has a low parapet with lengths of cable slung between its piers.
  const piers = Array.from({length: bays + 1}, (_, i) =>
    lo + 1.7 + (span - 3.4) * i / bays);
  const tops = piers.map((_, i) => windward ? (i === 1 || i === bays ? 2.6 : 1.74) : 1.01);
  for (const [i, t] of piers.entries()) {
    pier(k, pos, a, t, y, tops[i], windward && (i === 1 || i === bays));
    if (!i) continue;
    const left = piers[i - 1], gap = t - left;
    const n = max(3, round(gap / 2.19)), width = gap / n;
    const open = !windward && i % 2;
    for (let j = 0; j < n; j++) {
      const f = (j + .5) / n, x = left + gap * f;
      // A collapsed merlon ends on the same bed as the surviving blocks.
      const cut = windward && (i === 2 || i === bays) && abs(f - .5) < .31;
      const h = open ? .27 : !windward ? .59 : cut ? .64 : 1.34;
      const block = pos(x, .51);
      k.box(block, width - .045, 1.3, y - .08, h + .08,
        shade(St('stone'), .54 + .26 * pick(i, j)), a);
      k.box(block, width - .03, 1.48, y + h, .21, wet, a);
      if (windward && !cut && ((i === 1 && j < 3) || (i === 3 && j >= n-2)))
        k.box(block, width - .12, 1.27, y + h + .21, .91, St('wall'), a);
    }
    if (open) {
      const h = y + .93, u = left + .94, v = t - .94;
      for (const x of [u, v]) k.box(pos(x, .63), .22, .71, h - .21, .42, F('rust'), a);
      WORKS.chain(k, pos(u, .63), pos(v, .63), h, h, .24, .23);
    }
  }
}

export function revetment(k, b) {
  const main = b.id === 'p-storm-breach';
  if (!main && b.id !== 'p-corner-storm' && b.id !== 'p-breach-outfall') return;
  const a = angle(b.A, b.C);
  for (const edge of k.c.lay.edges) {
    if (edge.source.item.id !== b.id) continue;
    const l = [edge.a.x, edge.a.y], r = [edge.b.x, edge.b.y];
    const normal = (l[1]-b.A[1])*b.d[0] - (l[0]-b.A[0])*b.d[1];
    const side = Math.sign(normal);
    const project = p => (p[0]-b.A[0])*b.d[0] + (p[1]-b.A[1])*b.d[1];
    const start = min(project(l), project(r)), end = max(project(l), project(r));
    if (len(l, r) < 8 || abs(abs(normal) - b.w) > .05) continue;
    const pos = (t, out) => at(b.A, a, t, side * (b.w + out));
    if (main) {
      crown(k, pos, a, start + .49, end - .49, b.parts[0][2], side < 0);
    } else {
      // The flights already have sloping rails. Carry their load
      // through the upper landing, leaving both stair posts clear.
      for (const [lo, hi, y, to] of b.parts) {
        if (y !== to || y < 7) continue;
        const u = max(lo + 5.2, start + 2.4), v = min(hi - 5.2, end - 2.4);
        if (v - u < 7) continue;
        const n = max(1, round((v - u) / 14));
        for (let i = 0; i < n; i++) {
          const t = u + (i + .5) / n * (v - u);
          pier(k, pos, a, t, y, .84, false);
          const width = (v - u) / n;
          for (const s of [-1, 1]) {
            const p = pos(t + s * width / 4, .32);
            k.box(p, width / 2 - .05, 1.09, y - .68, 1.17, wet, a);
            k.box(p, width / 2 - .04, 1.22, y + .49, .23, St('stone'), a);
          }
        }
      }
    }
  }
}
