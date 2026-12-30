// Plan coordinates are metres. North is -y on paper and -z in the game.
// Local room coordinates are fractions of the bounding rectangle, measured
// from its centre. Doorways and sockets follow both rotation and resizing.
export const EPS = 1e-6;
export const rad = Math.PI / 180;
export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const round = (v, scale = 100) => Math.round(v * scale) / scale;
export const length = p => Math.hypot(p.x, p.y);
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
export const mul = (a, v) => ({ x: a.x * v, y: a.y * v });
export const dot = (a, b) => a.x * b.x + a.y * b.y;
export const cross = (a, b) => a.x * b.y - a.y * b.x;
export const perp = p => ({ x: -p.y, y: p.x });
export const mix = (a, b, t = 0.5) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
export const unit = v => mul(v, 1 / (length(v) || 1));
export const dir = deg => ({ x: Math.cos(deg * rad), y: Math.sin(deg * rad) });
export const degrees = v => Math.atan2(v.y, v.x) / rad;
export const wrap = deg => round(((((deg + 180) % 360) + 360) % 360) - 180);
export const rotate = (v, angle) => {
  const { x, y } = dir(angle);
  return { x: v.x * x - v.y * y, y: v.x * y + v.y * x };
};
export const local = (r, p) => rotate(sub(p, r), -r.angle);
export const world = (r, p) => add(r, rotate(p, r.angle));
export const fraction = (r, p) => {
  const q = local(r, p);
  return { x: q.x / r.w, y: q.y / r.h };
};
export const expand = (r, p) => world(r, { x: p.x * r.w, y: p.y * r.h });
export const nearest = (p, a, b) => {
  const ab = sub(b, a);
  return mix(a, b, clamp(dot(sub(p, a), ab) / (dot(ab, ab) || 1), 0, 1));
};

export function bounds(points) {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const p of points) {
    x0 = Math.min(x0, p.x);
    y0 = Math.min(y0, p.y);
    x1 = Math.max(x1, p.x);
    y1 = Math.max(y1, p.y);
  }
  if (!points.length) x0 = y0 = x1 = y1 = 0;
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
}

export const hits = (b, p, d = 0) => p.x >= b.x0 - d && p.x <= b.x1 + d && p.y >= b.y0 - d && p.y <= b.y1 + d;
export const overlap = (a, b, d = 0) => a.x0 <= b.x1 + d && b.x0 <= a.x1 + d && a.y0 <= b.y1 + d && b.y0 <= a.y1 + d;
export const edges = poly => poly.map((a, i) => [a, poly[(i + 1) % poly.length]]);
export const signedArea = poly => edges(poly).reduce((sum, [a, b]) => sum + cross(a, b), 0) / 2;

// Even-odd works for concave and oblique rooms. Boundary is handled
// separately where an inclusive test is needed.
export function inside(poly, p) {
  let odd = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i],
      b = poly[j];
    if (a.y > p.y !== b.y > p.y && p.x < a.x + (b.x - a.x) * ((p.y - a.y) / (b.y - a.y))) odd = !odd;
  }
  return odd;
}

export function atEdge(poly, p) {
  let best = { d: Infinity };
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length];
    const q = nearest(p, a, b),
      d = dist(p, q);
    if (d < best.d) best = { d, q, i, a, b };
  }
  return best;
}

export const contains = (poly, p, tol = EPS) => inside(poly, p) || atEdge(poly, p).d <= tol;

// Parameters on AB where CD meets it, including the endpoints of a
// coincident interval. Snapped, flush edges are common when drawing by hand.
export function cuts(a, b, c, d) {
  const ab = sub(b, a),
    cd = sub(d, c),
    ac = sub(c, a),
    den = cross(ab, cd);
  const inRange = x => x >= -EPS && x <= 1 + EPS;
  if (Math.abs(den) > EPS) {
    const t = cross(ac, cd) / den,
      u = cross(ac, ab) / den;
    return inRange(t) && inRange(u) ? [clamp(t, 0, 1)] : [];
  }
  const len = dot(ab, ab);
  if (Math.abs(cross(ac, ab)) > EPS || len < EPS) return [];
  const m = dot(ac, ab) / len,
    n = dot(sub(d, a), ab) / len;
  const left = Math.max(0, Math.min(m, n)),
    right = Math.min(1, Math.max(m, n));
  return left <= right + EPS ? [left, right] : [];
}

export function simple(poly) {
  if (poly.length < 3 || Math.abs(signedArea(poly)) < 0.25) return false;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i],
      b = poly[(i + 1) % poly.length],
      c = poly[(i + 2) % poly.length];
    if (dist(a, b) < 0.01) return false;
    const u = sub(a, b),
      v = sub(c, b);
    if (Math.abs(cross(u, v)) < EPS && dot(u, v) > 0) return false;
    for (let j = i + 2; j < poly.length; j++) {
      if (i === 0 && j === poly.length - 1) continue;
      if (cuts(a, b, poly[j], poly[(j + 1) % poly.length]).length) return false;
    }
  }
  return true;
}

export function shapePoints(shape) {
  if (shape === 'round' || shape === 'octagon') {
    const n = shape === 'round' ? 40 : 8;
    const shift = n === 8 ? 22.5 : 0;
    return Array.from({ length: n }, (_, i) => mul(dir((i * 360) / n + shift), 0.5 / Math.cos(shift * rad)));
  }
  return [
    { x: -0.5, y: -0.5 },
    { x: 0.5, y: -0.5 },
    { x: 0.5, y: 0.5 },
    { x: -0.5, y: 0.5 },
  ];
}

export const polygon = r => (r.points ?? shapePoints(r.shape)).map(p => expand(r, p));

export function reshape(points, angle = 0) {
  const flat = points.map(p => rotate(p, -angle)),
    b = bounds(flat);
  if (b.w < EPS || b.h < EPS) return null;
  const center = rotate(b, angle);
  return {
    ...center,
    w: b.w,
    h: b.h,
    shape: 'polygon',
    angle,
    points: flat.map(p => ({ x: (p.x - b.x) / b.w, y: (p.y - b.y) / b.h })),
  };
}

export function strip(a, b, width) {
  const side = mul(perp(unit(sub(b, a))), width / 2);
  return [sub(a, side), sub(b, side), add(b, side), add(a, side)];
}

// A point of useful clearance even in a U-shaped room whose centre
// is outside the floor. Scan at the intervals between vertex heights.
export function interior(poly, prefer = bounds(poly)) {
  if (inside(poly, prefer) && atEdge(poly, prefer).d > 0.6) return { x: prefer.x, y: prefer.y };
  const ys = [...new Set(poly.map(p => p.y))].sort((a, b) => a - b);
  const sides = edges(poly);
  let best = -1,
    hit = { ...poly[0] };
  for (let i = 1; i < ys.length; i++) {
    const y = (ys[i - 1] + ys[i]) * 0.5,
      xs = [];
    for (const [a, b] of sides) if (a.y > y !== b.y > y) xs.push(a.x + (b.x - a.x) * ((y - a.y) / (b.y - a.y)));
    xs.sort((a, b) => a - b);
    for (let j = 0; j + 1 < xs.length; j += 2) {
      const p = { x: (xs[j] + xs[j + 1]) * 0.5, y };
      const d = atEdge(poly, p).d;
      if (d > best) {
        best = d;
        hit = p;
      }
    }
  }
  return hit;
}
