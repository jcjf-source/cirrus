import test from 'node:test';
import assert from 'node:assert/strict';
import records from '../js/mesh/sockets_stair.js';
import models from '../js/mesh/props_stair.js';
import { stagesFor } from '../js/painted_stages.js';
import { climb, COURT } from '../js/choir/route.js';
import { onFloor } from '../js/footprint.js';
import { banks } from '../js/choir/edges.js';
import { projection, paneCoordinates } from '../js/choir/projection.js';

// Build the carvings and pivots without a GPU. Use the actual packed
// sculptures below to test how far each moving part can reach.
const context = new Proxy(
  {},
  {
    get(_, key) {
      return key === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8Array(w * h * 4) }) : () => context;
    },
  }
);
const prior = globalThis.document;
globalThis.document = { createElement: () => ({ getContext: () => context }) };
const { landmarks } = await import('../js/choir_stair.js');
const { workshop, frame } = await import('../js/choir/stone.js');
const { architecture } = await import('../js/choir/architecture.js');
const { fittings } = await import('../js/choir/fittings.js');
const { T } = await import('../js/gfx.js');
const { unpack } = await import('../js/mesh.js');

const stages = stagesFor('stair');
const lay = climb(stages, 'first-breath');
const placed = [],
  casts = [],
  solids = [];
let combHeight;
try {
  dress();
} finally {
  if (prior) globalThis.document = prior;
  else delete globalThis.document;
}
const count = (role, kind) => placed.filter(v => v.role === role && v.kind === 'stair' + kind);

function dress() {
  let role;
  const w = {
    lay,
    solids,
    g: new T.Group(),
    pal: { shade: [0, 0, 0] },
    aoP: [],
    aoC: [],
    lamps: [],
    halos: [],
    anim: [],
    night: {
      records,
      place(kind, x, z, yaw, scale, y, width) {
        const record = records[kind],
          group = new T.Group();
        assert.ok(record, kind);
        assert.ok([x, y, z, yaw, scale, width].every(Number.isFinite) && scale > 0 && width > 0, kind + ' at ' + role);
        for (const [name, part] of Object.entries(record.moving ?? {})) {
          const m = new T.Group();
          m.name = name;
          m.position.fromArray(part.at);
          group.add(m);
        }
        placed.push({ role, kind, x, y, z, yaw, scale, width, local: frame(x, y, z, yaw, scale) });
        return group;
      },
    },
  };
  const c = workshop(w, { track() {} });
  const light = {
    window(from, to, radius, strength, glass) {
      if (glass) {
        assert.ok(glass.g.idx.length && glass.width > 0 && glass.height > 0, role);
        assert.ok(
          glass.g.idx.every(i => i >= 0 && i < glass.g.n),
          role
        );
      }
      casts.push({ role, from, to, low: to[1], high: from[1], strength, project: projection(from, to, radius) });
    },
  };
  Object.assign(c, architecture(c), { medallion() {}, light, tree: fittings(c).tree });
  for (const p of lay.P) {
    role = p.role;
    landmarks[p.stage](c, p);
    if (role === 'restLoft') {
      // Shoot straight up from the bearing to find the underside of
      // the comb, including any bevel on the bottom of its clamp.
      const ray = new T.Ray(new T.Vector3(p.x, p.y + 3.2, p.z), new T.Vector3(0, 1, 0));
      const v = [new T.Vector3(), new T.Vector3(), new T.Vector3()],
        hit = new T.Vector3();
      combHeight = Infinity;
      for (let i = 0; i < c.k.idx.length; i += 3) {
        for (let j = 0; j < 3; j++) v[j].fromArray(c.k.pos, c.k.idx[i + j] * 3);
        if (ray.intersectTriangle(...v, false, hit) && hit.y > ray.origin.y + 0.22) combHeight = Math.min(combHeight, hit.y);
      }
    }
    for (const k of [c.k, c.glow]) {
      assert.equal(k.pos.length, k.nor.length, role);
      assert.equal(k.pos.length, k.col.length, role);
      for (const a of [k.pos, k.nor, k.col, k.uv, k.sw]) assert.ok(a.every(Number.isFinite), role);
      assert.ok(
        k.idx.every(i => i >= 0 && i < k.n),
        role
      );
    }
    c.finish();
  }
  assert.ok(solids.every(o => o.r > 0 && Number.isFinite(o.x + o.z + o.r)));
  for (const animate of w.anim) animate(3, false);
}

const distance = (x, z, o) => Math.hypot(x - o.x, z - o.z) - o.r;
const clear = (x, z, r) => solids.every(o => distance(x, z, o) >= r - 1e-5);

test('all twelve Choir Stair assemblies have finite surfaces, working pivots and known props', () => {
  assert.deepEqual(
    Object.keys(landmarks),
    stages.map(s => s.slug)
  );
  for (const [role, name, n, scale] of [
    ['foot', 'Bell', 2, 1],
    ['precentorLoft', 'Beat', 1, 1.2],
    ['yoke', 'Pendulum', 1, 1.4],
    ['belfryLoft', 'Bell', 1, 1.5],
    ['belfryLoft', 'Tongue', 1, 1.3],
    ['apron', 'Bell', 2, 1],
    ['evensongLoft', 'Rose', 1, 2],
    ['evensongLoft', 'Thrones', 1, 1.1],
    ['evensongLoft', 'Voices', 1, 1.3],
    ['mirrors', 'Frames', 3, 1],
    ['mirrors', 'Mirror', 3, 1],
    ['mirrors', 'Shard', 2, 1.2],
    ['keys', 'Keys', 3, 1],
    ['keys', 'Pipes', 4, 1.2],
    ['restLoft', 'Keys', 2, 1],
    ['restLoft', 'Drum', 1, 1.6],
  ])
    assert.deepEqual(
      count(role, name).map(v => v.scale),
      Array(n).fill(scale),
      role + ' ' + name
    );
  const [pendulum] = count('yoke', 'Pendulum'),
    [drum] = count('restLoft', 'Drum');
  for (const [model, part, height] of [
    [pendulum, 'arm', 7.6],
    [drum, 'drum', 3.2],
  ]) {
    const [x, y, z] = model.local(...records[model.kind].moving[part].at);
    const base = lay.byRole[model.role];
    assert.ok(Math.hypot(x - base.x, y - base.y - height, z - base.z) < 1e-5);
  }
});

test('the full sweep of the six movements leaves the walk and neighbouring stops clear', () => {
  const parts = new Set();
  const axis = new T.Vector3(),
    v = new T.Vector3(),
    spin = new T.Quaternion();
  for (const { kind, role, scale, local } of placed) {
    const p = lay.byRole[role];
    for (const [
      name,
      {
        at,
        axis: dir,
        range: [a, b],
      },
    ] of Object.entries(records[kind].moving ?? {})) {
      parts.add(name);
      const points = unpack(models[kind][name]).attributes.position;
      const [x, y, z] = local(...at);
      const walls = solids.filter(o => distance(x, z, o) < 4);
      axis.fromArray(dir);
      let radius = 0,
        side = 0,
        height = Infinity,
        reach = -Infinity;
      for (let i = 0; i < points.count; i++) {
        v.fromBufferAttribute(points, i);
        radius = Math.max(radius, scale * Math.sqrt(Math.max(0, v.lengthSq() - v.dot(axis) ** 2)));
      }
      for (let j = 0; j <= 16; j++) {
        spin.setFromAxisAngle(axis, a + ((b - a) * j) / 16);
        for (let i = 0; i < points.count; i++) {
          v.fromBufferAttribute(points, i).applyQuaternion(spin);
          side = Math.max(side, Math.abs(v.x) * scale);
          const h = y - p.y + v.y * scale;
          height = Math.min(height, h);
          if (h < 0.4 || h > 2.08) continue;
          const [u, , w] = local(at[0] + v.x, at[1] + v.y, at[2] + v.z);
          if (onFloor(p, u, w, 0.54)) reach = Math.max(reach, Math.min(...walls.map(o => distance(u, w, o))));
        }
      }
      assert.ok(reach < 0.415, role + ' ' + name + ' reaches ' + reach + ' m past its guard');
      if (name === 'drum') assert.ok(Number.isFinite(combHeight) && combHeight - y - radius >= 0.18, 'comb-to-pin clearance');
      if (name === 'arm') assert.ok(side < 3.6 && height > 2.8, 'pendulum lane');
      if (name === 'needle') assert.ok(side < 0.9, 'baton slot');
      if (name === 'pane') assert.ok(radius < 0.89, 'mirror guard');
      if (name === 'bell' && role === 'belfryLoft') assert.ok(height > 4.9, 'belfry headroom');
    }
  }
  assert.deepEqual([...parts].sort(), ['arm', 'bell', 'drum', 'key', 'needle', 'pane']);
});

test('each court, map jump, crossing, dodge lane and console approach has clearance', () => {
  assert.ok(solids.length);
  for (const p of lay.P) {
    if (p.boss) assert.ok(clear(p.x, p.z, COURT), p.role);
    assert.ok(clear(p.x + p.enter[0], p.z + p.enter[1], 0.8), p.role);
  }
  for (const { A, d, s0, s1, a, b } of lay.B) {
    for (let t = s0; t <= s1; t += 0.15) assert.ok(clear(A[0] + d[0] * t, A[1] + d[1] * t, 1.05), lay.P[a].role + ' to ' + lay.P[b].role);
  }
  const { x, z } = lay.byRole.yoke;
  for (const o of solids) {
    const dx = Math.max(0, Math.abs(o.x - x) - 6.1),
      dz = Math.max(0, Math.abs(o.z - z) - 1.5);
    assert.ok(Math.hypot(dx, dz) >= o.r, 'pendulum clearance');
  }
  const stations = count('keys', 'Keys');
  for (const station of stations) {
    const [u, , v] = station.local(0, 0, 2.13);
    assert.ok(clear(u, v, 1.5) && onFloor(lay.byRole.keys, u, v, 1.5), 'console approach');
  }
  for (const i of [0, 2]) assert.ok(Math.abs(stations[1].z - stations[i].z - 2.2) < 0.0001);
});

// Flood the furnished floor of each landing from its actual entry. Verify
// that a character, including room for their radius, can reach *every*
// threshold, including both returns and the optional side of the fan.
test('no combination of props can seal off a doorway or strand a walker', () => {
  assert.ok(solids.length);
  for (const [i, p] of lay.P.entries()) {
    const walls = solids.filter(o => distance(p.x, p.z, o) < p.bound + 1);
    const step = 0.33,
      radius = 0.55,
      size = Math.ceil((2 * p.bound) / step) + 3;
    const start = Math.floor(size / 2),
      seen = new Uint8Array(size * size);
    const key = (x, z) => start + Math.round((x - p.x) / step) + size * (start + Math.round((z - p.z) / step));
    const queue = [key(p.x + p.enter[0], p.z + p.enter[1])];
    for (let at = 0; at < queue.length; at++) {
      const id = queue[at];
      if (seen[id]) continue;
      const x = p.x + ((id % size) - start) * step,
        z = p.z + (Math.floor(id / size) - start) * step;
      seen[id] = 1;
      if (!onFloor(p, x, z, radius) || walls.some(o => distance(x, z, o) < radius)) continue;
      seen[id] = 2;
      queue.push(id + 1, id - 1, id + size, id - size);
    }
    for (const b of lay.B) {
      if (i !== b.a && i !== b.b) continue;
      const t = i === b.a ? b.s0 - 1.3 : b.s1 + 1.3;
      const [x, z] = b.A.map((v, j) => v + b.d[j] * t);
      assert.equal(seen[key(x, z)], 2, p.role + ' at ' + [x, z]);
    }
  }
});

// Static per-face coordinates must agree on a ray even when the glass,
// the receiver and the neighbouring treads are on different storeys.
test('each stained-glass projection reaches the correct floor and follows its ray across steps', () => {
  const { floors } = banks(lay);
  const pos = [],
    ends = [];
  for (const [i, loop] of floors.entries()) {
    for (const [x, z] of loop) pos.push(x, lay.P[i].y, z);
    ends.push(pos.length / 3);
  }
  const coords = paneCoordinates(pos, ends, casts);
  assert.equal(coords.length, (pos.length / 3) * 4);
  assert.ok(coords.every(Number.isFinite));
  const receivers = { foot: 'foot', stalls: 'stalls', evensongLoft: 'evensong', mirrors: 'solo' };
  assert.deepEqual(
    casts.map(c => c.role),
    Object.keys(receivers)
  );
  for (const [index, { role, from, to, project, strength }] of casts.entries()) {
    const room = lay.byRole[receivers[role]];
    assert.ok(onFloor(room, to[0], to[2]), role);
    assert.equal(room.y, to[1]);
    const mid = from.map((a, i) => (a + to[i]) / 2);
    for (const p of [from, mid, to]) assert.ok(Math.hypot(...project(...p)) < 1e-6, role);
    const [a, b] = project(to[0] + 0.73, to[1], to[2] - 2.17);
    const [u, v] = project(mid[0] + 0.73, mid[1], mid[2] - 2.17);
    assert.ok(Math.hypot(a - u, b - v) < 1e-6, role);
    const j = lay.P.indexOf(room);
    for (let k = ends[j - 1] ?? 0; k < ends[j]; k++) {
      assert.equal(coords[4 * k + 2], index, role);
      assert.ok(Math.abs(coords[4 * k + 3] - strength) < 1e-6, role);
    }
  }
  for (let j = ends.at(-2); j < ends.at(-1); j++) assert.equal(coords[4 * j + 3], 0, 'unlit crown');
});
