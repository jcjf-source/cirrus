import {
  add,
  bounds,
  clamp,
  contains,
  degrees,
  dist,
  expand,
  length,
  mix,
  mul,
  nearest,
  perp,
  polygon,
  rotate,
  strip,
  sub,
  unit,
} from './geometry.js';
import { endpoints, isBox, isLine, isMarker, isPath } from './plan.js';

export const toScreen = (view, p) => ({ x: (p.x - view.x) * view.zoom + view.w / 2, y: (p.y - view.y) * view.zoom + view.h / 2 });
export const toWorld = (view, p) => ({ x: (p.x - view.w / 2) / view.zoom + view.x, y: (p.y - view.h / 2) / view.zoom + view.y });
export const zoomAt = (view, point, zoom) => {
  const focus = toWorld(view, point);
  view.zoom = clamp(zoom, 0.025, 120);
  Object.assign(view, add(view, sub(focus, toWorld(view, point))));
};
export function footprint(item, index) {
  if (isBox(item)) return polygon(item);
  if (isLine(item)) return strip(...endpoints(item, index), item.width);
  return [item];
}
export const extent = (items, index) => bounds(items.flatMap(p => footprint(p, index)));
export function frame(view, b, pad = 58, limit = 30) {
  view.zoom = clamp(
    Math.min(Math.max(80, view.w - 2 * pad) / Math.max(1, b.w), Math.max(90, view.h - 2 * pad) / Math.max(1, b.h)),
    0.025,
    limit,
  );
  view.x = b.x;
  view.y = b.y;
}

export function handles(p, index, zoom, edit = false) {
  if (!p || isMarker(p)) return [];
  if (isLine(p)) {
    const [a, b] = endpoints(p, index);
    const offset = mul(perp(unit(sub(b, a))), p.width / 2);
    return [
      { ...a, key: 'a' },
      { ...b, key: 'b' },
      { ...add(mix(a, b), offset), key: 'width' },
    ];
  }
  if (edit && p.points) {
    const poly = polygon(p);
    const vertices = poly.map((q, i) => ({ ...q, i, key: 'vertex' }));
    if (poly.length < 128)
      poly.forEach((q, i) => {
        const end = poly[(i + 1) % poly.length];
        if (dist(q, end) * zoom > 34) vertices.push({ ...mix(q, end), i, key: 'insert' });
      });
    return vertices;
  }
  const result = [];
  for (const x of [-1, 0, 1])
    for (const y of [-1, 0, 1]) {
      if ((!x && !y) || (!x && p.w * zoom < 38) || (!y && p.h * zoom < 38)) continue;
      result.push({ ...expand(p, { x: x / 2, y: y / 2 }), key: 'resize', dx: x, dy: y });
    }
  const origin = expand(p, { x: 0, y: -0.5 });
  result.push({ ...add(origin, rotate({ x: 0, y: -29 / zoom }, p.angle)), key: 'rotate', origin });
  return result;
}
export function handleAt(app, point, pixels = 8) {
  return handles(app.selected, app.report.floor.index, app.view.zoom, app.vertices)
    .filter(h => dist(h, point) <= (h.key === 'rotate' ? pixels + 3 : pixels) / app.view.zoom)
    .sort((a, b) => dist(a, point) - dist(b, point))[0];
}
export const cursor = (p, h) => {
  if (!h) return 'default';
  if (h.key === 'rotate') return 'grab';
  if (h.key === 'insert') return 'copy';
  if (h.key !== 'resize') return 'move';
  const n = Math.round((degrees({ x: h.dx, y: h.dy }) + p.angle) / 45);
  return ['ew-resize', 'nwse-resize', 'ns-resize', 'nesw-resize'][(n + 16) % 4];
};

// Below the large markers, priority belongs to walls, then rooms, then
// path strips. A road's attached end under a room must not steal that room.
export function findAt(app, at, touch = false) {
  const { doc, report, view, layers } = app;
  const index = report.floor.index,
    pad = (touch ? 10 : 5) / view.zoom;
  const items = doc.items.slice().reverse();
  const lineHit = item => dist(at, nearest(at, ...endpoints(item, index))) <= Math.max(pad, item.width / 2);
  return (
    (layers.marks && items.find(i => isMarker(i) && dist(i, at) < (touch ? 20 : 14) / view.zoom)) ||
    items.find(i => ['door', 'zone', 'trigger'].includes(i.type) && contains(polygon(i), at, pad / 2)) ||
    items.find(i => i.type === 'wall' && lineHit(i)) ||
    items.find(i => i.type === 'room' && contains(polygon(i), at)) ||
    items.find(i => isPath(i) && lineHit(i))
  );
}

export function navigatorView(view, doc, index, small = false) {
  const b = extent(doc.items, index);
  const h = clamp(view.h * 0.23, small ? 92 : 114, small ? 117 : 175);
  const w = clamp((h * b.w) / (b.h || 1) + 14, small ? 70 : 103, small ? 102 : 172);
  const mini = { w: Math.round(w), h: Math.round(h) };
  frame(mini, b, 10, 10);
  return mini;
}
