import { waxworksStudy } from './waxworks.js';
import { foeTypes } from './foes.js';
import {
  add,
  contains,
  degrees,
  dir,
  dist,
  expand,
  fraction,
  interior,
  mix,
  mul,
  polygon,
  reshape,
  round,
  shapePoints,
  sub,
  wrap,
} from './geometry.js';

export const tools = {
  select: ['Select', 'V'],
  pan: ['Pan', 'H'],
  measure: ['Measure', 'M'],
  room: ['Room', 'R'],
  polygon: ['Freeform', 'P'],
  corridor: ['Corridor', 'C'],
  bridge: ['Bridge', 'B'],
  stairs: ['Stairs', 'S'],
  wall: ['Wall', 'W'],
  door: ['Door', 'D'],
  zone: ['Reserve area', 'A'],
  start: ['Start', '1'],
  enemy: ['Enemies', '2'],
  boss: ['Boss', '3'],
  treasure: ['Treasure', '4'],
  exit: ['Exit', '5'],
  trigger: ['Wave trigger', '6'],
  note: ['Note', 'N'],
};
export const markerTypes = ['start', 'enemy', 'boss', 'treasure', 'exit', 'note'];
export const pathTypes = ['corridor', 'stairs', 'bridge'];
export const isMarker = p => markerTypes.includes(p?.type);
export const isPath = p => pathTypes.includes(p?.type);
export const isLine = p => isPath(p) || p?.type === 'wall';
export const isBox = p => ['room', 'zone', 'door', 'trigger'].includes(p?.type);
// Who fights. They can be there from the start, or come in a wave.
export const isFoe = p => p?.type === 'enemy' || p?.type === 'boss';
export const maxWaves = 9;
// How far a level should run in metres, straight from start to exit. Advice only.
export const span = { min: 250, max: 500 };
export { foeTypes };
export const roles = { hall: 'Hall', arena: 'Combat', gallery: 'Side room', vault: 'Secret', boss: 'Boss arena', quay: 'Entrance' };
export const shapes = { rect: 'Rectangle', round: 'Circle / oval', octagon: 'Octagon', polygon: 'Freeform' };
export const typeNames = {
  ...Object.fromEntries(Object.entries(tools).map(([k, [name]]) => [k, name])),
  zone: 'Reserved area',
  enemy: 'Enemy pack',
  start: 'Player start',
};
// What a reserved area stands for. Whether it blocks the way can still be changed on each one.
export const zoneKinds = {
  architecture: { name: 'Architecture', solid: true, height: 3 },
  hazard: { name: 'Hazard floor', solid: false, height: 0.1 },
  objective: { name: 'Objective', solid: true, height: 2 },
  guide: { name: 'Floor inlay', solid: false, height: 0.1 },
};
export const zoneShapes = { rect: 'Box', round: 'Cylinder' };
export function setKind(p, kind) {
  const { name, solid, height } = zoneKinds[kind];
  if (p.name === typeNames.zone || Object.values(zoneKinds).some(k => k.name === p.name)) p.name = name;
  if (solid !== p.solid) Object.assign(p, { solid, height });
  p.kind = kind;
  return p;
}
export const pathKinds = { main: 'Main route', side: 'Shortcut', secret: 'Secret path' };

export const uid = () => globalThis.crypto?.randomUUID?.() ?? 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2);
export const blank = (name = 'Untitled level') => ({
  format: 'cirrus-plan',
  version: 1,
  id: uid(),
  name,
  notes: '',
  items: [],
});
export const byId = doc => new Map(doc.items.map(p => [p.id, p]));
export const roomCount = doc => doc.items.filter(p => p.type === 'room').length;
// Reference data URLs are immutable and can be several megabytes apiece.
// Copy just the array of attachments when taking a gesture/undo snapshot.
export function cloneItem(p) {
  const item = { ...p, refs: [...p.refs] };
  if (p.anchor) item.anchor = { ...p.anchor };
  if (p.points) item.points = p.points.map(q => ({ ...q }));
  if (isLine(p)) {
    item.a = { ...p.a };
    item.b = { ...p.b };
  }
  return item;
}
export const clonePlan = doc => ({ ...doc, items: doc.items.map(cloneItem) });
const base = (type, name) => ({ id: uid(), type, name: name || typeNames[type], notes: '', refs: [] });

export function room(x, y, w = 42, h = 36, name, shape = 'rect') {
  return { ...base('room', name), x, y, w, h, angle: 0, shape, role: 'hall', level: 0, clear: 0 };
}
export function box(type, x, y, w, h) {
  if (type === 'room') return room(x, y, w, h);
  const common = { ...base(type), x, y, w, h, angle: 0 };
  if (type === 'trigger') return common;
  return type === 'zone' ? { ...common, kind: 'architecture', shape: 'rect', solid: true, height: 3 } : { ...common, hidden: false };
}
export function marker(type, x, y, parent) {
  const p = { ...base(type), x, y, parent: parent ?? null };
  if (type === 'enemy') Object.assign(p, { enemy: 'porter', count: 3, radius: 4 });
  return p;
}
// The waves a trigger brings, in order: [{ wave: 1, packs: [...] }, ...]
export function wavesOf(items, trigger) {
  const waves = new Map();
  for (const p of items) if (isFoe(p) && p.trigger === trigger.id) waves.set(p.wave, [...(waves.get(p.wave) ?? []), p]);
  return [...waves].sort(([a], [b]) => a - b).map(([wave, packs]) => ({ wave, packs }));
}
export function release(p) {
  delete p.trigger;
  delete p.wave;
}
export function line(type, a, b, width) {
  const p = { ...base(type), a, b, width: width ?? { wall: 0.6, corridor: 10, bridge: 9, stairs: 8 }[type] };
  if (type === 'wall') p.height = 3;
  else Object.assign(p, { way: 'main', level: 0, end: type === 'stairs' ? 3 : 0 });
  return p;
}
export const origin = r => interior(polygon(r), r.anchor ? expand(r, r.anchor) : r);
export const pin = (r, at = origin(r)) => ({ room: r.id, ...fraction(r, at) });
export function resolve(socket, index) {
  const r = index.get(socket.room);
  if (!r) return { x: socket.x, y: socket.y };
  const point = expand(r, socket);
  return contains(polygon(r), point) ? point : origin(r);
}
export function endpoints(p, index) {
  return [resolve(p.a, index), resolve(p.b, index)];
}
export const middle = (p, index) => (isLine(p) ? mix(...endpoints(p, index)) : p.type === 'room' ? origin(p) : { x: p.x, y: p.y });
export function roomAt(doc, point) {
  return doc.items.findLast(p => p.type === 'room' && contains(polygon(p), point));
}

// Internal partitions scale with the room. Keep a cross-room wall in
// world space so moving a single room cannot skew the partition.
export function attachWall(doc, wall, loose = false) {
  const [a, b] = endpoints(wall, byId(doc));
  const owner = !loose && doc.items.findLast(r => r.type === 'room' && contains(polygon(r), a) && contains(polygon(r), b));
  wall.a = owner ? pin(owner, a) : a;
  wall.b = owner ? pin(owner, b) : b;
}

export function resizeContents(doc, before, after) {
  if (before.type !== 'room') return;
  for (const mark of doc.items)
    if (mark.parent === before.id) {
      const q = expand(after, fraction(before, mark));
      Object.assign(mark, q);
      if (isBox(mark)) mark.angle = wrap(mark.angle + after.angle - before.angle);
    }
}

// Dragging an entire connection away detaches it. Moving a room carries
// its contents and stretches its approaches without breaking their sockets.
export function translate(doc, ids, delta) {
  const index = byId(doc);
  const old = new Map(doc.items.filter(isLine).map(p => [p.id, endpoints(p, index)]));
  for (const item of doc.items) {
    if (!ids.has(item.id) && !ids.has(item.parent)) continue;
    if (!isLine(item)) {
      Object.assign(item, add(item, delta));
      if (item.parent && !ids.has(item.parent)) item.parent = null;
      continue;
    }
    for (const [i, key] of ['a', 'b'].entries()) {
      if (!ids.has(item[key].room)) item[key] = add(old.get(item.id)[i], delta);
    }
  }
}

export function remove(doc, ids) {
  // Leave independent parts of a drawing where they were. A link whose two
  // ends are removed goes away with them. Markers are preserved as loose pins.
  const index = byId(doc);
  doc.items = doc.items.filter(p => !ids.has(p.id) && !(isLine(p) && ids.has(p.a.room) && ids.has(p.b.room)));
  for (const item of doc.items) {
    if (ids.has(item.parent)) item.parent = null;
    if (ids.has(item.trigger)) release(item);
    if (isLine(item)) for (const key of ['a', 'b']) if (ids.has(item[key].room)) item[key] = resolve(item[key], index);
  }
}

export function copies(doc, ids, offset, rename = true) {
  const index = byId(doc);
  const source = doc.items.filter(
    p =>
      !['start', 'exit'].includes(p.type) &&
      (ids.has(p.id) || ids.has(p.parent) || (isLine(p) && ids.has(p.a.room) && ids.has(p.b.room))),
  );
  const idMap = new Map(source.map(p => [p.id, uid()]));
  return source.map(p => {
    const q = cloneItem(p);
    q.id = idMap.get(p.id);
    if (rename && p.type === 'room') q.name = p.name.slice(0, 74) + ' copy';
    if (p.parent) q.parent = idMap.get(p.parent) || null;
    if (p.trigger) q.trigger = idMap.get(p.trigger) ?? p.trigger; // a copied pack still comes with the same trigger
    if (!isLine(p)) Object.assign(q, add(q, offset));
    else
      for (const key of ['a', 'b']) {
        const room = idMap.get(p[key].room);
        q[key] = room ? { ...p[key], room } : add(resolve(p[key], index), offset);
      }
    return q;
  });
}

export function changeShape(p, shape) {
  if (shape === p.shape) return;
  if (shape === 'polygon') p.points = shapePoints(p.shape);
  else {
    delete p.points;
    delete p.anchor;
  }
  p.shape = shape;
}

export function setLine(p, index, changes) {
  const [a, b] = endpoints(p, index);
  const angle = changes.angle ?? degrees(sub(b, a)),
    span = changes.length ?? dist(a, b);
  if (p.type !== 'wall') p.end = index.get(p.b.room)?.level ?? p.end;
  p.b = add(a, mul(dir(angle), span));
}

const roomNotes = [
  'The arrival point. Leave the quay clear for a wide view into the hall.',
  'Cauldrons on the west wall, open arches to the east. Keep the central floor clear for combat.',
  'Let the first stream of wax lead towards the furnaces.',
  'Twin furnaces should frame the entrance. Keep the side routes visible.',
  'Rows of moulds along the edges. Leave both doors clear.',
  'Skimming pans around a broad fighting floor.',
  'Gold cloth hanging above the final climb.',
  'The final cooling floor overlooks the workshops below.',
];
const studies = { 0: ['quay'], 1: ['waxworks', 'hall'], 2: ['materials'], 3: ['furnace'], 6: ['cloth'], 7: ['rotunda'] };
export const reference = {
  quay: { src: 'art/editor/tallow-quay.webp', name: 'Tallow quay' },
  waxworks: { src: 'art/editor/receiving-hall.jpg', name: 'The receiving hall' },
  hall: { src: 'art/editor/receiving-hall.webp', name: 'Receiving hall cutaway' },
  furnace: { src: 'art/editor/double-furnace.webp', name: 'The double furnace' },
  cloth: { src: 'art/editor/cloth-of-gold.webp', name: 'Cloth of gold' },
  rotunda: { src: 'art/editor/cooling-floor.webp', name: 'The cooling floor' },
  materials: { src: 'art/editor/materials.webp', name: 'Stone, iron and wax' },
};
export function waxworks() {
  const site = waxworksStudy;
  const { rooms: P, links: B } = site;
  const doc = blank(site.title);
  doc.notes = site.brief;
  const elevations = [0];
  for (const b of B) elevations[b.b] ??= (elevations[b.a] || 0) + (b.stairs?.rise ?? 0);
  const rooms = P.map((p, i) => {
    const r = room(p.x, p.z, 0, 0, p.stop);
    Object.assign(r, reshape(p.outline.map(([x, y]) => ({ x, y }))));
    r.anchor = fraction(r, { x: p.x, y: p.z });
    r.level = round(elevations[i] ?? 0);
    r.role = ['quay', 'arena', 'arena', 'arena', 'hall', 'arena', 'hall', 'boss', 'vault'][i] ?? 'gallery';
    r.clear = r.role === 'arena' || r.role === 'boss' ? p.r * 2 : 0;
    r.notes = roomNotes[i] ?? '';
    r.refs = (studies[i] || []).map(builtin => ({ builtin }));
    return r;
  });
  doc.items.push(...rooms);
  for (const b of B) {
    const type = b.stairs ? 'stairs' : b.aisle ? 'corridor' : 'bridge';
    const p = line(type, pin(rooms[b.a]), pin(rooms[b.b]), 2 * b.w);
    p.level = rooms[b.a].level;
    p.end = rooms[b.b].level;
    p.way = b.b === 8 ? 'secret' : b.aisle ? 'side' : 'main';
    doc.items.push(p);
  }
  const place = (i, type, dx = 0, dy = 0, extra = {}) => {
    const p = marker(type, P[i].x + dx, P[i].z + dy, rooms[i].id);
    doc.items.push(Object.assign(p, extra));
  };
  place(0, 'start');
  place(1, 'enemy', -9, -9, { name: 'Receiving crew', enemy: 'porter', count: 3 });
  place(2, 'enemy', 8, -7, { enemy: 'wickrunner', count: 4 });
  place(3, 'enemy', 10, -11, { enemy: 'waxknight', count: 2 });
  place(5, 'enemy', -10, -6, { enemy: 'lampthief' });
  place(7, 'boss', 0, 9, { name: 'Keeper of the vats' });
  place(7, 'exit');
  place(8, 'treasure');
  place(9, 'treasure', 5, -5);
  place(11, 'treasure');
  return doc;
}
