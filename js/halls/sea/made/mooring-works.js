// The Mooring. Each length of chain has its own swivel in the closest
// hole of the iron casting. A post on a bend can take two different leads.
import { at, angle } from '../../cathedral/blocks.js';
import { WORKS } from './made.js';
import { mix3, pick, sub, unit } from './bench.js';
import { B, F, lantern, place, shade } from './parts.js';

const { PI, round, cos, sin, max, hypot } = Math;

// The pier has four equally spaced, recessed sockets on a 1.38 m radius.
function socket(p, direction, other) {
  const turn = PI / 2, a = direction + turn * round((angle(p, other) - direction) / turn);
  return { p, a, hub: at(p, a, 1.88) };
}

// A cylindrical stem takes the load through the socket. The iron cheeks
// turn about the stem's vertical kingpin and aim at the other end.
function swivel(k, {p, a, hub}, target, y) {
  const P = place(k, p, a), lead = angle(hub, target), Q = place(k, hub, lead);
  const pin = .91, iron = shade(F('iron'), .64), rust = shade(F('rust'), .72);
  k.spindle(P(1.23, y), P(1.95, y), [[.46, 0], [.47, .29], [.38, .4],
    [.34, .54], [.29, .8], [.29, 1], [0, 1]], iron, {n: 16});
  k.lathe(hub, y - .38, [[0, 0], [.27, 0], [.22, .09], [.22, .66],
    [.27, .69], [.27, .76], [0, .76]], rust, {n: 12});
  for (const s of [-1, 1]) {
    k.beam([Q(0, y, .14 * s), Q(.32, y, .36 * s), Q(pin, y, .36 * s)],
      .16, .36, iron);
  }
  k.spindle(Q(pin, y, -.55), Q(pin, y, .55), [[0, 0], [.21, 0], [.21, .12], [.14, .14],
    [.14, .86], [.21, .88], [.21, 1], [0, 1]], rust);
  for (const s of [-1, 1]) {
    k.spindle(Q(pin, y, .54 * s), Q(pin, y, .59 * s), [[.095, 0], [.08, .83], [0, 1]], B('aged'), {n: 6});
  }
  // Salt and rust trail down the tapered facet underneath each load.
  const stain = Array.from({length: 7}, (_, i) => {
    const t = i / 6, r = (1.24 + .36 * t) * cos(PI / 8) + .012;
    return [-1, 1].map(s => P(r, 6.4 - 4.2 * t, .36 * s + .05 * sin(i + a)));
  });
  k.sheet(stain, ['stain', [.42, .105, .026]], {flip: true, uv: (i, j) => [j * .247, 1 - i / 6]});
  return at(hub, lead, pin);
}

WORKS.mooringSpan = (k, p, q, height, sag, a, b, end) => {
  const start = socket(p, a, q), last = end === undefined ? socket(q, b, p) : null;
  const A = swivel(k, start, last?.hub ?? q, height);
  const Z = last ? swivel(k, last, start.hub, height) : q;
  pinnedChain(k, A, Z, height, end ?? height, sag, 1, !!last);
};

// A and Z are the centres of transverse pins, or a loose end under salt.
export function pinnedChain(k, A, Z, y0, y1, sag, scale, last = true) {
  const trace = Array.from({length: 33}, (_, i) => {
    const t = i / 32;
    return k.v([A[0] + (Z[0] - A[0]) * t, A[1] + (Z[1] - A[1]) * t],
      y0 + (y1 - y0) * t - 4 * sag * t * (1 - t));
  });
  // Space the joints by length along the hanging curve. An odd number
  // leaves both end links upright over their transverse shackle pins.
  const arc = [0];
  for (let i = 1; i < trace.length; i++) arc.push(arc[i - 1] + hypot(...sub(trace[i], trace[i - 1])));
  const length = arc.at(-1), count = max(3, 2 * round((length / (2.43 * scale) - 1) / 2) + 1);
  const side = unit([A[1] - Z[1], 0, Z[0] - A[0]]);
  let joint = trace[0], j = 1;
  for (let i = 0; i < count; i++) {
    const d = (i + 1) * length / count;
    while (j < arc.length - 1 && arc[j] < d) j++;
    const next = mix3(trace[j - 1], trace[j], (d - arc[j - 1]) / (arc[j] - arc[j - 1]));
    const span = sub(next, joint), along = unit(span);
    const face = i % 2 ? [-along[1] * side[2], hypot(along[0], along[2]), along[1] * side[0]] : side;
    // The centre lines overlap by two bar radii between links, or by
    // one bar radius plus the radius of the shackle pin at a swivel.
    const L = hypot(...span), head = (i ? .165 : .305) * scale, tail = (last && i === count - 1 ? .305 : .165) * scale;
    k.link(mix3(joint, next, .5 + (tail - head) / (2 * L)), along, face, (L + head + tail) / 2, .66 * scale, .165 * scale,
      shade(F(i % 4 === 2 ? 'rust' : 'iron'), .55 + .34 * pick(i, A[0])), 8);
    joint = next;
  }
}

// There is still a working navigation lamp over the bell on its stranded
// float. The little roof and reflector move with the bent top of the cage.
WORKS.buoyLamp = (k, p, a) => {
  const P = place(k, p, a);
  k.lathe(p, 4.21, [[.74, 0], [.66, .12], [.44, .16], [0, .16]], B('aged'));
  lantern(k, P(0, 4.37), 1.37, {a, strength: .75, halo: .75});
  for (let i = 0; i < 4; i++) {
    const t = a + i * PI / 2;
    k.tube([k.v(at(p, t, 1.21), 4.15), k.v(at(p, t, 1.21), 4.57)], .046, F('rust'));
  }
  k.tube(Array.from({length: 32}, (_, i) => k.v(at(p, a + i * PI / 16, 1.21), 4.56)),
    .045, F('iron'), {closed: true});
};
