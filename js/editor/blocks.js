// A blockout uses the actual plan dimensions. The 1 m stones and brass
// 5 m divisions are rulers. Keep the edges low so the entrances read at
// the game camera angle. There is no random placement or campaign scenery.
import * as T from '../three.js';
import { add, dir, dist, mix, mul, polygon, strip, sub, world } from './geometry.js';
import { height, onPath, surface } from './floor.js';

export const xyz = (p, y) => [p.x, y, p.y];
const gold = 0xe9b970,
  stone = 0x9694a0,
  deep = 0x454557,
  pale = 0xd2c6b3;
const metal = 0x5e5050;
const neutral = 0xc7c7ce;

// Reserved areas: the body, then its edge
const zoneTints = {
  architecture: [0x918197, 0xdab697],
  hazard: [0xff6a1c, 0x7d2413],
  objective: [0xe0a53a, 0xfff0bf],
  guide: [0xb8925a, 0x7d6138],
};
const grow = (p, by) => polygon({ ...p, w: Math.max(0.05, p.w + by), h: Math.max(0.05, p.h + by) });
export function paving() {
  const canvas = document.createElement('canvas');
  const w = (canvas.width = canvas.height = 1024);
  const g = canvas.getContext('2d', { willReadFrequently: true }),
    a = w / 10;
  g.fillStyle = '#3f4351';
  g.fillRect(0, 0, w, w);
  let seed = 781;
  const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 10; j++) {
      const x = i * a,
        y = j * a,
        inset = 1;
      const v = 135 + Math.floor(random() * 13);
      g.fillStyle = `rgb(${v - 8} ${v} ${v + 8})`;
      g.fillRect(x + inset, y + inset, a - 2 * inset, a - 2 * inset);
      g.fillStyle = '#d7dfe280';
      g.fillRect(x + 1, y + 1, a - 2, 1.6);
      g.fillRect(x + 1, y + 1, 1.5, a - 2);
      g.fillStyle = '#45485e65';
      g.fillRect(x + 1, y + a - 3, a - 2, 2);
      g.fillRect(x + a - 3, y + 1, 2, a - 2);
    }
  g.strokeStyle = '#cfad77';
  g.lineWidth = 2;
  for (let i = 0; i <= 10; i += 5) {
    g.beginPath();
    g.moveTo(a * i, 0);
    g.lineTo(a * i, w);
    g.moveTo(0, a * i);
    g.lineTo(w, a * i);
    g.stroke();
    for (let j = 0; j <= 10; j += 5) {
      g.save();
      g.translate(a * i, a * j);
      g.rotate(Math.PI / 4);
      g.fillStyle = '#575158';
      g.fillRect(-11, -11, 22, 22);
      g.strokeRect(-8, -8, 16, 16);
      g.fillStyle = '#e4c58c';
      g.fillRect(-3, -3, 6, 6);
      g.restore();
    }
  }
  const image = g.getImageData(0, 0, w, w);
  for (let i = 0; i < image.data.length; i += 4) {
    const diff = (random() + random() - 1) * 10;
    for (let j = 0; j < 3; j++) image.data[i + j] += diff;
  }
  g.putImageData(image, 0, 0);
  const texture = new T.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.flipY = false;
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

const linear = new T.Color();
// Merge non-interactive parts by room. Vertex colours store baked light
// so the graphics and software paths can draw the very same triangles.
export class Batch {
  constructor() {
    this.positions = [];
    this.colours = [];
  }
  face(points, colour, shade = 1) {
    linear.setHex(colour).multiplyScalar(shade);
    for (let i = 2; i < points.length; i++)
      for (const p of [points[0], points[i - 1], points[i]]) {
        this.positions.push(...p);
        this.colours.push(linear.r, linear.g, linear.b);
      }
  }
  sides(lower, upper, tint, light = 1) {
    for (let i = 0; i < lower.length; i++) {
      const j = (i + 1) % lower.length,
        a = lower[i],
        b = lower[j];
      const dx = b[0] - a[0],
        dz = b[2] - a[2];
      const shade = 0.54 + (0.16 * dx + 0.24 * dz) / (Math.hypot(dx, dz) || 1);
      this.face([a, b, upper[j], upper[i]], tint, shade * light);
    }
  }
  beam(a, b, width, y0, h, tint, slope = 0) {
    const poly = strip(a, b, width);
    const lower = poly.map((p, i) => xyz(p, y0 + (i === 1 || i === 2 ? slope : 0)));
    const upper = lower.map(([x, y, z]) => [x, y + h, z]);
    this.sides(lower, upper, tint);
    this.face(upper, tint);
  }
  box(p, w, d, base, h, tint, angle = 0) {
    const v = mul(dir(angle), w / 2);
    this.beam(sub(p, v), add(p, v), d, base, h, tint);
  }
  prism(poly, y, h, tint) {
    const upper = poly.map(p => xyz(p, y + h));
    this.sides(poly.map(p => xyz(p, y)), upper, tint);
    this.face(upper, tint);
  }
  drum(c, r, y, h, tint, n = 8, top = r, offset = { x: 0, y: 0 }) {
    const bottom = [],
      cap = [];
    for (let i = 0; i < n; i++) {
      const v = dir(((i + 0.5) * 360) / n);
      bottom.push(xyz(add(c, mul(v, r)), y));
      cap.push(xyz(add(add(c, offset), mul(v, top)), y + h));
    }
    this.sides(bottom, cap, tint);
    this.face(cap, tint);
  }
  ring(c, r, y, width, tint, n = 48) {
    for (let i = 0; i < n; i++) {
      const a = dir((i * 360) / n),
        b = dir(((i + 1) * 360) / n);
      this.face(
        [xyz(add(c, mul(a, r - width)), y), xyz(add(c, mul(a, r)), y), xyz(add(c, mul(b, r)), y), xyz(add(c, mul(b, r - width)), y)],
        tint,
      );
    }
  }
  mesh(material) {
    if (!this.positions.length) return null;
    const geo = new T.BufferGeometry();
    const positions = new T.Float32BufferAttribute(this.positions, 3);
    geo.setAttribute('position', positions);
    geo.setAttribute('color', new T.Float32BufferAttribute(this.colours, 3));
    if (material.map) {
      const uv = new Float32Array(positions.count * 2);
      for (let i = 0; i < positions.count; i++) {
        uv[i * 2] = positions.getX(i) * 0.1;
        uv[i * 2 + 1] = positions.getZ(i) * 0.1;
      }
      geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
    }
    geo.computeBoundingSphere();
    const mesh = new T.Mesh(geo, material);
    mesh.userData.blockout = true;
    return mesh;
  }
}

export const material = (options = {}) =>
  new T.MeshBasicMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    ...options,
  });

function roomFloor(paving, batch, c) {
  const y = c.item.level,
    poly = c.poly;
  const tint = { quay: 0xeffdfd, vault: 0xffdfbc, gallery: 0xc9edf1, boss: 0xffcfbf }[c.item.role] || 0xf1f0f6;
  const tris = T.ShapeUtils.triangulateShape(
    poly.map(p => new T.Vector2(p.x, p.y)),
    [],
  );
  for (const tri of tris)
    paving.face(
      tri.map(i => xyz(poly[i], y)),
      tint,
    );
  if (c.item.clear) {
    const r = c.item.clear / 2;
    batch.ring(c.center, r, y + 0.014, 0.075, 0xdbc59b, 96);
    batch.ring(c.center, r - 0.19, y + 0.013, 0.034, metal, 96);
  }
}

function pathFloor(paving, batch, c) {
  const w = c.item.width / 2,
    stair = c.item.type === 'stairs' && c.flight > 0 && c.rise;
  const tone = c.item.way === 'secret' ? 0xd9bde8 : c.item.type === 'bridge' ? 0xffe4bd : 0xd5deeb;
  const point = (s, d, y) => xyz(onPath(c, s, d), y - 0.018);
  function face(a, b, y, z, colour = tone, band = false) {
    if (b - a < 0.0001) return;
    (band ? batch : paving).face([point(a, -w, y), point(b, -w, z), point(b, w, z), point(a, w, y)], colour);
  }
  const end = c.s0 + c.flight;
  face(0, c.s0, c.low, c.low);
  face(end, c.span, c.high, c.high);
  if (stair) {
    const steps = Math.min(c.steps, 512),
      run = c.flight / steps,
      rise = c.rise / steps;
    for (let i = 0; i < steps; i++) {
      const a = c.s0 + i * run,
        y = c.low + i * rise,
        z = y + rise;
      const tread = Math.max(y, z),
        s = rise > 0 ? a : a + run;
      face(a, a + run, tread, tread, i % 2 ? 0x9e9ca3 : 0xa5a5ad, true);
      const lip = Math.min(0.055, run / 2);
      face(rise > 0 ? a : a + run - lip, rise > 0 ? a + lip : a + run, tread + 0.008, tread + 0.008, i % 5 ? 0xd5cdc1 : gold, true);
      batch.face([point(s, -w, y), point(s, w, y), point(s, w, z), point(s, -w, z)], 0x646577);
    }
  } else {
    face(c.s0, end, c.low, c.high);
    if (c.flight <= 0.0001 && c.leave < c.entry) face(0, c.span, c.low, c.high);
  }
  if (c.leave - c.entry > 3.8) {
    // Paired brass stripes mark a change of space, including flush joins.
    for (const s of [c.entry + 1, c.leave - 1]) {
      if (stair && s >= c.s0 && s <= end) continue;
      const y = c.heightAt(onPath(c, s));
      face(s - 0.07, s + 0.07, y + 0.018, y + 0.018, 0xdab87d, true);
    }
  }
}

function lamp(batch, p, y, lights) {
  batch.drum(p, 0.35, y, 0.17, deep, 8);
  batch.drum(p, 0.28, y + 0.16, 0.1, pale);
  batch.drum(p, 0.22, y + 0.26, 1.28, stone, 8, 0.172);
  batch.drum(p, 0.28, y + 1.54, 0.14, gold);
  batch.drum(p, 0.2, y + 1.68, 0.13, metal, 8, 0.38);
  batch.drum(p, 0.24, y + 1.81, 0.48, 0xffda81, 6, 0.07);
  batch.drum(p, 0.18, y + 1.81, 0.28, 0xfff0b0, 6, 0.16);
  lights.push(new T.Vector3(p.x, y + 2.04, p.y));
}

// Follow the continuous collision height, breaking long parapets at
// landings so they never slice across a flight of stairs.
function edge(batch, segment, lights) {
  const { a, b, source: c } = segment;
  const parts = [0, 1];
  if (c.flight && c.rise) {
    // Project onto the lane. End caps have no rise.
    const along = p => (p.x - c.a.x) * c.forward.x + (p.y - c.a.y) * c.forward.y;
    if (Math.abs(along(b) - along(a)) > 0.001)
      for (const s of [c.s0, c.s0 + c.flight]) {
        const t = (s - along(a)) / (along(b) - along(a));
        if (t > 0 && t < 1) parts.push(t);
      }
  }
  parts.sort((a, b) => a - b);
  const isBridge = c.item.type === 'bridge',
    w = isBridge ? 0.26 : 0.42;
  for (let j = 1; j < parts.length; j++) {
    const u = mix(a, b, parts[j - 1]),
      v = mix(a, b, parts[j]);
    if (dist(u, v) < 0.005) continue;
    const base = c.heightAt(u),
      slope = c.heightAt(v) - base;
    batch.beam(u, v, w, base - (isBridge ? 1.32 : 8), isBridge ? 1.55 : 8.55, stone, slope);
    batch.beam(u, v, w + 0.1, base - 0.21, 0.32, deep, slope);
    batch.beam(u, v, w + 0.04, base + 0.1, 0.043, gold, slope);
    batch.beam(u, v, w + 0.065, base + (isBridge ? 0.23 : 0.55), 0.11, neutral, slope);
    if (isBridge) batch.beam(u, v, 0.09, base + 0.93, 0.08, gold, slope);
    const len = dist(u, v),
      posts = Math.min(80, Math.max(1, Math.ceil(len / (isBridge ? 3 : 7))));
    for (let k = 0; k < posts; k++) {
      if (len < 2.2) continue;
      const p = mix(u, v, k / posts),
        y = c.heightAt(p);
      if (k === 0 && len > 3.5 && !lights.some(q => Math.hypot(q.x - p.x, q.z - p.y) < 4.5)) lamp(batch, p, y, lights);
      else {
        batch.drum(p, 0.235, y, 0.96, stone, 6);
        batch.drum(p, 0.27, y + 0.96, 0.1, pale, 6);
      }
    }
  }
}

function door(batch, p, y) {
  const r = p.w / 2,
    rail = Math.min(0.48, p.w * 0.15);
  const tint = p.hidden ? 0xc895df : gold;
  for (const sign of [1, -1]) {
    const q = world(p, { x: sign * (r + rail / 2), y: 0 });
    batch.box(q, rail, p.h, y, 2.85, stone, p.angle);
    for (const k of [0, 2.67]) batch.box(q, rail + 0.2, p.h + 0.13, y + k, 0.18, tint, p.angle);
  }
  const arch = (a, out, d) =>
    xyz(world(p, { x: Math.cos(a) * (r + out), y: d * p.h * 0.5 }), y + 2.84 + Math.sin(a) * (Math.min(r, 2.4) + out));
  for (let i = 0; i < 16; i++) {
    const a = (Math.PI * i) / 16,
      b = (Math.PI * (i + 1)) / 16,
      t = i % 2 ? stone : neutral;
    for (const d of [1, -1]) batch.face([arch(a, 0, d), arch(b, 0, d), arch(b, rail, d), arch(a, rail, d)], t, 0.8);
    for (const w of [0, rail]) batch.face([arch(a, w, 1), arch(b, w, 1), arch(b, w, -1), arch(a, w, -1)], w ? t : deep);
  }
}

export function build(scene, t) {
  const pavingMat = material({ map: paving() }),
    solid = material();
  const lights = [],
    fade = [];
  const attach = (batch, mat = solid) => {
    const mesh = batch.mesh(mat);
    if (mesh) scene.add(mesh);
    return mesh;
  };
  const { floor } = t;
  for (const cell of floor.cells) {
    const floorBatch = new Batch(),
      perimeter = new Batch();
    if (cell.center) roomFloor(floorBatch, perimeter, cell);
    else pathFloor(floorBatch, perimeter, cell);
    for (const s of floor.outer) if (s.source === cell) edge(perimeter, s, lights);
    attach(floorBatch, pavingMat);
    attach(perimeter);
  }
  // Hide a tall obstacle when directly between camera and player.
  for (const s of floor.walls) {
    const batch = new Batch(),
      h = s.source.item.height,
      w = s.thick * 2;
    const y = height(floor, s.a),
      rise = height(floor, s.b) - y;
    batch.beam(s.a, s.b, w, y, h, stone, rise);
    batch.beam(s.a, s.b, w + 0.03, y + Math.max(0, h - 0.22), 0.08, gold, rise);
    batch.beam(s.a, s.b, w + 0.065, y + h - 0.07, 0.078, pale, rise);
    fade.push({ mesh: attach(batch), poly: strip(s.a, s.b, w), top: y + h + Math.max(0, rise) });
  }
  for (const p of floor.index.values()) {
    if (!['door', 'zone', 'trigger', 'start', 'exit', 'treasure'].includes(p.type)) continue;
    const y = height(floor, p),
      batch = new Batch();
    if (p.type === 'zone' || p.type === 'trigger') {
      if (p.solid) {
        const [body, edge] = zoneTints[p.kind];
        batch.prism(polygon(p), y, p.height, body);
        batch.prism(grow(p, 0.03), y + p.height * 0.97 - 0.05, 0.05, edge);
      } else if (p.kind === 'hazard' || p.kind === 'guide') {
        // Let into the floor, with a darker rim
        const [body, edge] = zoneTints[p.kind];
        batch.prism(polygon(p), y + 0.012, 0.012, edge);
        batch.prism(grow(p, -Math.min(0.3, p.w * 0.25, p.h * 0.25)), y + 0.02, 0.016, body);
      } else {
        const corners = polygon(p),
          tint = { architecture: 0xc3a8ef, objective: 0xffc944 }[p.kind] ?? 0xcbe86b;
        corners.forEach((q, i) => batch.beam(q, corners[(i + 1) % corners.length], p.type === 'trigger' ? 0.14 : 0.07, y + 0.015, 0.02, tint));
      }
      const mesh = attach(batch);
      if (p.solid) fade.push({ mesh, poly: floor.blocks.find(b => b.item === p).poly, top: y + p.height });
    } else if (p.type === 'door') {
      door(batch, p, y);
      fade.push({ mesh: attach(batch), poly: floor.doors.find(d => d.item === p).poly, top: y + 5.7 });
    } else if (surface(floor, p)) {
      const tint = p.type === 'start' ? 0x78edbf : p.type === 'exit' ? 0x8fdcff : gold;
      const radius = p.type === 'treasure' ? 1.2 : 1.85;
      batch.ring(p, radius, y + 0.032, 0.09, tint);
      batch.ring(p, radius - 0.18, y + 0.03, 0.03, tint);
      if (p.type === 'treasure') {
        batch.box(p, 1.35, 0.85, y, 0.84, 0x935734);
        for (const s of [-1, 1]) batch.box(add(p, { x: s * 0.48, y: 0 }), 0.16, 0.87, y, 0.87, gold);
        batch.box(p, 1.37, 0.89, y + 0.57, 0.09, metal);
        batch.box(add(p, { x: 0, y: 0.45 }), 0.22, 0.08, y + 0.39, 0.32, gold);
      } else {
        for (let k = 0; k < 4; k++) {
          const q = add(p, mul(dir(k * 90), radius));
          batch.box(q, 0.2, 0.2, y + 0.04, 0.022, tint, 45);
        }
      }
      attach(batch);
    }
  }
  return { lights, fade, solid };
}
