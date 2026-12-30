// Editor projects have their own store. No crew, profile or save APIs.
import { simple, polygon } from './geometry.js';
import { clonePlan, isBox, isLine, isFoe, isMarker, isPath, foeTypes, maxWaves, pathKinds, shapes, roles, reference, uid, zoneKinds, zoneShapes } from './plan.js';

const maxBytes = 56 * 1024 * 1024;
const limit = 500;
const validate = (test, message = 'This is not a valid Cirrus plan.') => {
  if (!test) throw Error(message);
};
const num = (v, min = -10000, max = 10000) => {
  validate(Number.isFinite(v) && v >= min && v <= max, 'An item has invalid coordinates or dimensions.');
  return v;
};
const point = p => ({ x: num(p.x), y: num(p.y) });
const choice = (items, key) => {
  validate(typeof key === 'string' && Object.hasOwn(items, key));
  return key;
};
const text = (s, n = 120) => {
  validate(typeof s === 'string' && s.length <= n);
  return s;
};
const id = s => {
  validate(typeof s === 'string' && /^[a-zA-Z0-9_-]{1,90}$/.test(s));
  return s;
};
const socket = q => (q.room ? { room: id(q.room), x: num(q.x, -0.51, 0.51), y: num(q.y, -0.51, 0.51) } : point(q));
const imageFile = /^[\p{L}\p{N}][\p{L}\p{N} ._-]{0,120}\.(png|jpe?g|webp|gif)$/iu;
const picture = q => {
  if (q.builtin) return { builtin: choice(reference, q.builtin) };
  if (q.file) {
    validate(typeof q.file === 'string' && imageFile.test(q.file), 'Reference filenames must be plain image names in this level’s folder.');
    return q.name ? { file: q.file, name: text(q.name, 120) } : { file: q.file };
  }
  validate(
    typeof q.src === 'string' &&
      q.src.length < 12 * 1024 * 1024 &&
      /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+=*$/.test(q.src),
    'Reference images must be embedded PNG, JPEG, GIF or WebP files.',
  );
  return { name: text(q.name, 280), src: q.src };
};

// Rebuild only known fields. No source code, arbitrary URLs, markup or
// file paths pass through from a shared drawing.
export function decode(data) {
  validate(data?.format === 'cirrus-plan' && data.version === 1, 'Open a Cirrus plan JSON file exported by this editor.');
  validate(Array.isArray(data.items) && data.items.length <= limit, `A plan can hold up to ${limit} items.`);
  const items = [],
    seen = new Map();
  let imageBytes = 0;
  for (const raw of data.items) {
    validate(raw && (isBox(raw) || isLine(raw) || isMarker(raw)), 'There is an unknown tool in this plan.');
    const item = { id: id(raw.id), type: raw.type, name: text(raw.name), notes: text(raw.notes, 5000) };
    validate(!seen.has(item.id), 'Two objects share an ID.');
    if (item.type === 'start' || item.type === 'exit') validate(!items.some(p => p.type === item.type), 'Use a single start and exit.');
    seen.set(item.id, item.type);
    validate(Array.isArray(raw.refs) && raw.refs.length <= 12);
    item.refs = raw.refs.map(picture);
    for (const r of item.refs) imageBytes += r.src?.length || 0;
    validate(imageBytes < 50 * 1024 * 1024, 'This would exceed the reference image limit. Remove an image first.');
    if (isLine(raw)) {
      Object.assign(item, { a: socket(raw.a), b: socket(raw.b), width: num(raw.width, 0.1, 300) });
      if (isPath(raw))
        Object.assign(item, { way: choice(pathKinds, raw.way), level: num(raw.level, -250, 250), end: num(raw.end, -250, 250) });
      else item.height = num(raw.height, 0.1, 70);
    } else {
      Object.assign(item, point(raw));
      if (raw.parent && item.type !== 'room') item.parent = id(raw.parent);
    }
    if (isBox(raw)) Object.assign(item, { angle: num(raw.angle, -360, 360), w: num(raw.w, 0.1, 3000), h: num(raw.h, 0.1, 3000) });
    if (isFoe(item) && raw.trigger) {
      Object.assign(item, { trigger: id(raw.trigger), wave: num(raw.wave, 1, maxWaves) });
      validate(Number.isInteger(item.wave));
    }
    switch (item.type) {
      case 'room':
        Object.assign(item, {
          shape: choice(shapes, raw.shape),
          role: choice(roles, raw.role),
          clear: num(raw.clear, 0, 3000),
          level: num(raw.level, -250, 250),
        });
        if (raw.anchor) item.anchor = point(raw.anchor);
        if (raw.shape === 'polygon') {
          validate(Array.isArray(raw.points) && raw.points.length >= 3 && raw.points.length <= 128);
          item.points = raw.points.map(p => ({ x: num(p.x, -0.501, 0.501), y: num(p.y, -0.501, 0.501) }));
          validate(simple(polygon(item)), 'A freeform room folds across itself.');
        }
        break;
      case 'enemy':
        Object.assign(item, { enemy: choice(foeTypes, raw.enemy), count: num(raw.count, 1, 12), radius: num(raw.radius, 0, 50) });
        validate(Number.isInteger(item.count));
        break;
      case 'door':
        item.hidden = !!raw.hidden;
        break;
      case 'zone':
        item.solid = !!raw.solid;
        // Plans from before the kinds have neither of these
        item.kind = choice(zoneKinds, raw.kind ?? (item.solid ? 'architecture' : 'guide'));
        item.shape = choice(zoneShapes, raw.shape ?? 'rect');
        item.height = num(raw.height, 0.1, 70);
        break;
    }
    items.push(item);
  }
  for (const p of items)
    for (const room of [p.parent, p.a?.room, p.b?.room]) {
      if (room) validate(seen.get(room) === 'room', 'A connection points to a missing room.');
    }
  for (const p of items) if (p.trigger) validate(seen.get(p.trigger) === 'trigger', 'A pack waits for a wave trigger that is missing.');
  // Keep a matching absolute height if either socket is later detached.
  const levels = new Map(items.filter(p => p.type === 'room').map(p => [p.id, p.level]));
  for (const p of items)
    if (isPath(p)) {
      p.level = levels.get(p.a.room) ?? p.level;
      p.end = levels.get(p.b.room) ?? p.end;
    }
  const doc = { format: 'cirrus-plan', version: 1, id: id(data.id), name: text(data.name), notes: text(data.notes, 5000), items };
  if (data.site) {
    // The level of the game this plan is for, such as lamps.arrival
    validate(typeof data.site === 'string' && /^[a-z]{1,40}\.[a-z]{1,40}$/.test(data.site));
    doc.site = data.site;
  }
  return doc;
}

export async function openFile(file) {
  validate(file.size < maxBytes, 'That file is too large. Please use a plan under 56 MB.');
  let data;
  try {
    data = JSON.parse(await file.text());
  } catch {
    throw Error('This file is not JSON. Open a .cirrus.json plan.');
  }
  const doc = decode(data);
  doc.id = uid(); // a file import never overwrites an existing project
  return doc;
}

export function download(name, blob) {
  const link = document.createElement('a');
  link.download = name;
  link.href = URL.createObjectURL(blob);
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
export const fileStem = doc =>
  doc.name
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '') || 'level';
export const exportPlan = doc =>
  download(fileStem(doc) + '.cirrus.json', new Blob([JSON.stringify(decode(doc), null, 2)], { type: 'application/json' }));

export async function attach(files, doc, item) {
  const result = [];
  validate(files.length + item.refs.length <= 12, 'Each item holds up to 12 reference images.');
  let total = doc.items.reduce((s, p) => s + p.refs.reduce((a, x) => a + (x.src?.length || 0), 0), 0);
  for (const file of files) {
    validate(/^image\/(jpeg|png|webp|gif)$/.test(file.type), 'Use JPEG, PNG, WebP or GIF images.');
    validate(file.size <= 8 * 1024 * 1024, 'Each reference can be up to 8 MB.');
    const src = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(Error('The image could not be read.'));
      reader.readAsDataURL(file);
    });
    total += src.length;
    validate(total < 50 * 1024 * 1024, 'This plan has reached its reference image limit.');
    const img = new Image();
    img.src = src;
    try {
      await img.decode();
    } catch {
      throw Error('The image could not be opened.');
    }
    result.push(picture({ src, name: file.name || 'Reference' }));
  }
  return result;
}

const dbName = 'cirrus-level-plans';
async function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(dbName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('projects', { keyPath: 'id' });
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(Error('Storage is blocked in another tab.'));
    request.onsuccess = () => resolve(request.result);
  });
}
const summary = r => ({
  id: r.id,
  name: r.doc.name,
  site: r.doc.site,
  file: r.file?.name,
  pending: !!r.pending,
  modified: r.modified,
  rooms: r.doc.items.filter(p => p.type === 'room').length,
});
const recent = (a, b) => b.modified - a.modified;
async function persistentLibrary() {
  try {
    const db = await openDB();
    function operation(mode, run) {
      return new Promise((resolve, reject) => {
        const tx = db.transaction(['projects'], mode),
          request = run(tx.objectStore('projects'));
        tx.oncomplete = () => resolve(request.result);
        tx.onabort = tx.onerror = () => reject(tx.error || Error('Could not save on this device.'));
      });
    }
    return {
      list: async () => (await operation('readonly', s => s.getAll())).map(summary).sort(recent),
      read: id => operation('readonly', s => s.get(id)),
      write: record => operation('readwrite', s => s.put(record)),
      remove: id => operation('readwrite', s => s.delete(id)),
    };
  } catch {
    const prefix = dbName + '.';
    return {
      list: async () =>
        Object.keys(localStorage)
          .filter(k => k.startsWith(prefix))
          .map(k => summary(JSON.parse(localStorage.getItem(k))))
          .sort(recent),
      read: async id => JSON.parse(localStorage.getItem(prefix + id)),
      write: async r => localStorage.setItem(prefix + r.id, JSON.stringify(r)),
      remove: async id => localStorage.removeItem(prefix + id),
    };
  }
}

// A restricted iframe or a full disk must not make New and Open unusable.
// Keep temporary records distinct from a successful browser save.
export async function library() {
  const persistent = await persistentLibrary();
  const session = new Map();
  return {
    async list() {
      const entries = await persistent.list().catch(() => []);
      return entries
        .filter(r => !session.has(r.id))
        .concat([...session.values()].map(r => ({ ...summary(r), temporary: true })))
        .sort(recent);
    },
    async read(id) {
      const record = session.get(id);
      return record ? { ...record, doc: clonePlan(record.doc) } : persistent.read(id);
    },
    async write(record) {
      try {
        await persistent.write(record);
        session.delete(record.id);
        return true;
      } catch {
        session.set(record.id, { ...record, doc: clonePlan(record.doc) });
        return false;
      }
    },
    async remove(id) {
      const temporary = session.delete(id);
      try {
        await persistent.remove(id);
      } catch (error) {
        if (!temporary) throw error;
      }
    },
  };
}
