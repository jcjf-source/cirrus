// The ink-coloured courses continue from the door across the bridges. Each
// tread has a real top, shadowed riser, brass nose and two sloping handrails.
import { T, box } from '../gfx.js';
import { sheet } from '../painted.js';
import { flags } from '../night_path.js';
import { strip } from './carving.js';
import { banks, treads } from './edges.js';
import { BOTH, INK, SLATE, PALE, BRASS, GOLD, PEARL, stone, rod } from './stone.js';
import { arcade, foundation, underBay, corbel } from './undercroft.js';

const { PI, round, abs, max } = Math;
// A fan for each convex platform. Deliberately keep the first and last
// corners, where the walkway must touch both edges without a gap.
function paving({ w, light }) {
  const surface = flags('stair', sheet.now('art/prop/floor-stair.jpg')).clone();
  surface.color.setScalar(1.4);
  surface.roughness = 0.68;
  const pos = [],
    uv = [],
    ends = [],
    col = [],
    ix = [];
  function lay(points, y) {
    const start = pos.length / 3;
    for (const [i, [x, z]] of points.entries()) {
      pos.push(x, y, z);
      uv.push(x / 14, z / 14);
      col.push(1, 1, 1);
      if (i >= 2) ix.push(start, start + i, start + i - 1);
    }
    ends.push(pos.length / 3);
  }
  function finish() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setAttribute('sway', new T.BufferAttribute(new Uint8Array(pos.length / 3), 1));
    g.setIndex(ix);
    g.computeVertexNormals();
    const m = new T.Mesh(g, light.paving(surface, g, ends));
    m.name = 'Choir paving';
    m.renderOrder = 3;
    m.receiveShadow = true;
    w.g.add(m);
  }
  return { lay, finish, dispose: () => surface.dispose() };
}

function edge(c, e, p, posts) {
  const { y } = p;
  const kind = arcade(p),
    open = kind === 'open';
  const { k, put } = c,
    { yaw, width: L, at } = e;
  if (L < 0.02) return;
  const block = (u, v, h, width, height, depth, tint, tex) => {
    const [x, z] = at(u, v);
    stone(k, x, y + h, z, width, height, depth, tint, yaw, tex);
  };
  if (!open) {
    block(0, -0.16, -0.96, L + 0.13, 0.73, 0.62, SLATE, 'ashlar');
    block(0, -0.11, -1.28, L + 0.15, 0.086, 0.73, BRASS);
  }
  block(0, 0.01, -0.36, L + 0.035, 0.66, 0.48, INK, 'ashlar');
  block(0, 0.02, -0.63, L + 0.04, 0.074, 0.57, BRASS);
  block(0, 0.02, -0.07, L + 0.022, 0.19, 0.6, PALE, 'aged');
  if (L < 0.38) return;
  // Inset edging viewed from above. A hairline of gold runs between the
  // keys and the dark drop. Nothing crosses an entrance.
  block(0, -0.38, -0.019, L - 0.04, 0.062, 0.047, GOLD);
  const bays = max(1, round(L / 4.6));
  for (let i = 0; i < bays; i++) {
    const u = ((i + 0.5) / bays - 0.5) * L,
      width = L / bays;
    if (width > 2.4 && !open) {
      const [x, z] = at(u, 0.12);
      underBay(c, p, kind, x, z, yaw, width, i);
    }
  }
  const count = max(1, round(L / 2));
  for (let i = 0; i < count; i++) {
    const [x, z] = at(((i + 0.5) / count - 0.5) * L);
    put('Rail', x, y + 0.005, z, yaw, 0.99, L / count / 2);
    if (open || p.role === 'apron' || p.role === 'yoke' || p.role === 'solo')
      put('Apron', x, y - 0.12, z, yaw + PI, 0.98, L / count / 2.01);
  }
  for (let i = 0; i <= bays; i++) {
    const [x, z] = at((i / bays - 0.5) * L);
    const key = round(x * 100) + '/' + round(z * 100);
    if (posts.has(key)) continue;
    posts.add(key);
    put('Newel', x, y, z, yaw, p.boss ? 0.965 : 1);
    if (!open && L > 2) corbel(c, p, kind, x, z, yaw, i);
  }
}

// Sheet B. Caps follow the slope but uprights stay plumb every .4 m.
// On the fan the upper rail returns to straight at the last nosing.
function rail(c, b, at, s) {
  const { k } = c;
  const width = t => (b.width ? b.width(t) : b.w);
  for (const [from, to, y0, y1] of b.parts) {
    const length = to - from;
    const point = (t, h, u = 0) => {
      const d = from + length * t;
      const [x, z] = at(s * (width(d) - 0.025 + u), d);
      return [x, y0 + (y1 - y0) * t + h, z];
    };
    const pieces = b.fan ? 12 : 1;
    for (let i = 0; i < pieces; i++) {
      const a = i / pieces,
        d = (i + 1) / pieces;
      for (const [h, r, colour] of [
        [-0.53, 0.4, INK],
        [-0.78, 0.052, BRASS],
        [-0.04, 0.162, SLATE],
        [0.105, 0.035, GOLD],
        [0.56, 0.052, BRASS],
        [0.632, 0.088, PALE],
      ])
        rod(k, point(a, h), point(d, h), r, colour, r, 8);
    }
    const n = max(1, round(length / 0.4));
    for (let i = 0; i < n; i++) {
      const a = i / n,
        mid = (i + 0.5) / n,
        end = (i + 1) / n;
      rod(k, point(a, 0.1), point(a, 0.56), 0.043, BRASS, 0.028, 5);
      for (const f of [a, end]) {
        rod(k, point(f, 0.37), point(mid, 0.565), 0.032, SLATE, 0.046, 4);
        rod(k, point(f, -0.39, 0.336), point(mid, -0.19, 0.336), 0.028, GOLD, 0.019, 4);
        rod(k, point(f, -0.39, 0.336), point(mid, -0.59, 0.336), 0.028, GOLD, 0.019, 4);
      }
      rod(k, point(mid, -0.562, 0.284), point(mid, -0.235, 0.284), 0.084, [0x322d47, 0x78435a], 0.085, 4);
    }
    const count = max(1, round(length / 2));
    for (let i = 1; i <= count; i++) {
      if (i === count && abs(to - b.s1) < 0.03) continue;
      c.put('Newel', ...point(i / count, 0), Math.atan2(b.d[0], b.d[1]));
    }
  }
}

// Open ribs below a flight, with the organ visible through the spandrels.
// Sloping edges share their sockets with the first and last returns.
function soffit(c, b, at, yaw) {
  const { k } = c;
  for (const [from, to, y0, y1] of b.parts) {
    if (abs(y1 - y0) < 0.01) continue;
    const p = (s, h, t) => {
      const d = from + (to - from) * t,
        [x, z] = at(s * (b.width?.(d) ?? b.w), d);
      return [x, y0 + (y1 - y0) * t + h, z];
    };
    for (const s of BOTH) {
      const high = y0 > y1 ? 0 : 1;
      rod(k, p(s, -0.83, 0), p(s, -0.83, 1), 0.083, GOLD, 0.083);
      rod(k, p(s, -1, high), p(s, -4.5, high), 0.2, SLATE, 0.29, 8);
      rod(k, p(s, -4.21, high), p(s, -0.7, 1 - high), 0.13, BRASS, 0.19);
    }
    const [x, z] = at(0, (from + to) / 2);
    c.put('Bridge', x, (y0 + y1) / 2 - 0.71, z, yaw, 1.33, b.w / 2);
  }
}

// The fan has curved nosings as well as flared sides. Sample the same
// points on adjoining treads so there are no slivers of sky at a riser.
function sweep(k, top, b, at, { t, run, y }) {
  const a = t - run / 2,
    d = t + run / 2;
  const arc = (p, u = 0) => Array.from({ length: 21 }, (_, i) => at(b.width(p) * (i / 10 - 1), p - u));
  const line = (points, height) => points.map(([x, z]) => [x, y + height, z]);
  const front = arc(a),
    back = arc(d),
    edge = arc(a, 0.025);
  for (let i = 0; i < 20; i++) top.lay([front[i], front[i + 1], back[i + 1], back[i]], y);
  strip(k, line(front, 0), line(front, -0.975), SLATE, 'ashlar');
  strip(k, line(front, -0.974), line(back, -0.81), INK, 'blocks');
  strip(k, line(front, 0.004), line(edge, 0.004), PALE);
  strip(k, line(edge, 0.004), line(edge, -0.071), PALE);
  strip(k, line(arc(a, 0.014), -0.084), line(arc(a, 0.014), -0.117), GOLD);
  for (const s of BOTH) {
    // The inner seam marks the standard six-metre bay inside the flare.
    const mark = (x0, x1, w, tint) => {
      const band = u => [at(s * (x0 + u), a), at(s * (x1 + u), d)].map(([x, z]) => [x, y + 0.009, z]);
      strip(k, band(0), band(w), tint);
    };
    mark(2.929, 2.929, 0.071, BRASS);
    mark(b.width(a) - 0.55, b.width(d) - 0.55, 0.075, GOLD);
    const side = [front[s < 0 ? 0 : 20], back[s < 0 ? 0 : 20]];
    strip(k, line(side, 0), line(side, -0.97), SLATE, 'ashlar');
  }
}

function tread(c, top, b, at, yaw, step, index) {
  if (b.fan) return sweep(c.k, top, b, at, step);
  const { t, run, y, rise } = step;
  const a = t - run / 2,
    d = t + run / 2;
  const lo = b.w,
    hi = b.w;
  const [x, z] = at(0, t);
  const block = (u, v, h, w, height, depth, tint) => {
    const [px, pz] = at(u, v);
    stone(c.k, px, y + h, pz, w, height, depth, tint, yaw);
  };
  top.lay([at(-lo, a), at(lo, a), at(hi, d), at(-hi, d)], y);
  const slab = box(2 * b.w - 0.03, 0.93, run);
  c.k.add(slab, SLATE, { p: [x, y - 0.473, z], r: [0, yaw, 0], tex: ['ashlar', 1.8] });
  if (rise) {
    const lip = rise > 0 ? a : d,
      span = rise > 0 ? lo : hi;
    block(0, lip, -0.037, 2 * span - 0.05, 0.074, 0.073, PALE);
    block(0, lip, -0.115, 2 * span - 0.07, 0.028, 0.045, GOLD);
    if (b.keyboard)
      for (let i = -7; i <= 7; i++) {
        const x = i * 0.36;
        block(x, t, -0.009, 0.34, 0.038, run * 0.93, PEARL);
        if ((i + 7) % 7 !== 2 && (i + 7) % 7 !== 6) block(x + 0.18, t + 0.071, 0.019, 0.174, 0.05, run * 0.51, INK);
      }
  }
  for (const s of BOTH) {
    const u = b.w;
    block(s * (u - 0.43), t, -0.024, 0.058, 0.078, run, GOLD);
    block(s * (u - 0.62), t, -0.024, 0.19, 0.064, run, INK);
    if (rise) block(s * (u - 0.62), t, -0.019, 0.135, 0.062, run * (index % 4 ? 0.61 : 0.85), GOLD);
  }
}

export function floor(c) {
  const { lay, k } = c,
    { floors, rims } = banks(lay);
  const top = paving(c),
    posts = new Set();
  function room(p, index) {
    top.lay(floors[index], p.y);
    for (const e of rims[index]) edge(c, e, p, posts);
    foundation(k, p, floors[index]);
  }
  function bridge(b) {
    const { at, yaw, steps } = treads(b);
    steps.forEach((step, i) => tread(c, top, b, at, yaw, step, i));
    for (const side of BOTH) rail(c, b, at, side);
    soffit(c, b, at, yaw);
  }
  return { room, bridge, finish: top.finish, dispose: top.dispose, rims };
}
