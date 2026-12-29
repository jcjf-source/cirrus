import test from 'node:test';
import assert from 'node:assert/strict';
import records from '../js/mesh/sockets_stair.js';
import models from '../js/mesh/props_stair.js';
import { stagesFor } from '../js/painted_stages.js';
import { climb, COURT } from '../js/choir/route.js';
import { onFloor } from '../js/footprint.js';
import { paintedView } from '../js/lookout.js';
import { banks, thresholds } from '../js/choir/edges.js';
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
const { foundation } = await import('../js/choir/undercroft.js');
const { T } = await import('../js/gfx.js');
const { unpack } = await import('../js/mesh.js');
const { reducedModel } = await import('../js/thrift.js');

const stages = stagesFor('stair');
const lay = climb(stages, 'first-breath');
const placed = [],
  casts = [],
  solids = [];
let combHeight, drive;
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
  // Compare only pieces which actually turn, leaving static groups and
  // the order in which the masonry batches were flushed out of the test.
  const pose = () => w.g.children.map(m => m.rotation.z);
  const tick = (time, steady) => {
    for (const animate of w.anim) animate(time, steady);
    return pose();
  };
  const rest = pose(),
    initial = tick(0, true),
    moving = tick(3, false),
    held = tick(6, true);
  drive = { rest, initial, moving, held };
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

// Trace the actual surfaces from below. The court itself is intentionally
// the same size in each case, so it cannot stand in for the lower silhouette.
test('the five vaults fit their shared spring and leave the bell mouth, ribs and gear open', () => {
  const floors = banks(lay).floors;
  let courts = 0;
  for (const [i, p] of lay.P.entries()) {
    if (!p.boss) continue;
    const c = workshop({ lay }, { track() {} });
    let joint;
    const mount = c.mount;
    c.mount = (x, y, z, yaw, size, build) => {
      assert.equal(x, p.x);
      assert.equal(z, p.z);
      assert.equal(y, p.y - 7.9);
      joint = c.k.n;
      mount(x, y, z, yaw, size, build);
    };
    foundation(c, p, floors[i]);
    assert.ok(c.glow.n > 0, p.role + ' has no enamel');
    c.k.put(c.glow, new T.Matrix4());
    const { pos, idx, nor, uv, n } = c.k;
    assert.ok(joint > 0 && n > joint, p.role);
    assert.ok(
      [pos, nor, uv].every(a => a.every(Number.isFinite)),
      p.role
    );
    assert.ok(
      idx.every(j => j >= 0 && j < n),
      p.role
    );
    let highest = -Infinity,
      reach = 0;
    for (let j = joint * 3; j < pos.length; j += 3) {
      highest = Math.max(highest, pos[j + 1] - p.y);
      reach = Math.max(reach, Math.hypot(pos[j] - p.x, pos[j + 2] - p.z));
    }
    assert.ok(highest > -7.9 && highest < -7 && reach < 12, p.role);
    const a = new T.Vector3(),
      b = new T.Vector3(),
      d = new T.Vector3(),
      hit = new T.Vector3();
    const depth = (x, z) => {
      const ray = new T.Ray(new T.Vector3(x + p.x, p.y - 41, z + p.z), new T.Vector3(0, 1, 0));
      let below = 0;
      for (let j = 0; j < idx.length; j += 3) {
        a.fromArray(pos, 3 * idx[j]);
        b.fromArray(pos, 3 * idx[j + 1]);
        d.fromArray(pos, 3 * idx[j + 2]);
        if (ray.intersectTriangle(a, b, d, false, hit)) below = Math.max(below, p.y - hit.y);
      }
      return below;
    };
    if (p.role === 'belfry') assert.ok(depth(0.11, 0.21) + 8 < depth(7.86, 0.09), 'missing tongue');
    if (p.role === 'precentor') assert.ok(depth(0.04, 1.71) > depth(8.18, 1.71) + 6, 'graduated pipes');
    if (p.role === 'evensong') assert.ok(depth(0.03, 0.071) > depth(4.3, 0.52) + 7, 'lantern');
    if (p.role === 'solo') assert.ok(depth(0.02, 9.8) > depth(0.02, -9.8) + 4, 'asymmetric cut');
    if (p.role === 'rest') {
      // Halfway between the hub and rim, look through a spoke, then
      // rotate by half a tooth group while keeping the same radius.
      const wheel = a => depth(6 * Math.sin(a), 6 * Math.cos(a));
      assert.ok(wheel(0.01) > wheel(Math.PI / 8) + 3, 'open spokes');
    }
    courts++;
  }
  assert.equal(courts, 5);
});

test('a distant carving keeps the last paint on each side and preserves its packed seams', () => {
  const g = new T.BufferGeometry(),
    pos = [],
    rgba = [],
    uv = [],
    idx = [];
  for (let i = 0; i < 14; i++) {
    // All copies land in the same three cells. The last has the reverse
    // winding and the front panels start on different corners.
    const a = i * 3,
      b = a + 1,
      c = a + 2;
    pos.push(i * 0.005, 0, 0, 1, 0, 0, 0, 1, 0);
    for (const j of [a, b, c]) {
      rgba.push(32 * j, 100 + j, 60000 - j, 65535);
      uv.push(j, -j);
    }
    if (i === 13) idx.push(a, c, b);
    else if (i % 3) idx.push(c, a, b);
    else idx.push(a, b, c);
  }
  const original = new T.InterleavedBuffer(new Uint16Array(rgba), 4);
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new T.InterleavedBufferAttribute(original, 3, 0, true));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  const low = reducedModel(g, 0.6, true);
  assert.equal(low.index.count, 6);
  assert.equal(low.attributes.position.count, 6);
  assert.ok(low.attributes.color.normalized);
  assert.equal(low.attributes.color.data.stride, 4);
  const actual = Array.from(low.index.array, i => low.attributes.uv.getX(i));
  assert.deepEqual(actual, [36, 37, 38, 39, 41, 40]);
  for (const [j, i] of low.index.array.entries()) {
    assert.equal(low.attributes.color.getZ(i), g.attributes.color.getZ(actual[j]));
    assert.equal(low.attributes.position.getX(i), actual[j] % 3 === 1 ? 1 : 0);
  }
  assert.equal(g.attributes.position.count, 42);
  assert.deepEqual([...g.index.array], idx);
  assert.equal(reducedModel(g, 0.6), null);
});

test('the intake pair and the two geared drives hold their exact phase at reduced motion', () => {
  const { rest, initial, moving, held } = drive;
  assert.deepEqual(initial, rest);
  assert.deepEqual(held, moving);
  const turn = moving.map((angle, i) => angle - rest[i]).filter(a => Math.abs(a) > 1e-6);
  assert.equal(turn.length, 8);
  const [left, right, wheel, smallA, smallB, back, smallC, smallD] = turn;
  assert.ok(Math.abs(left + right) < 1e-6);
  assert.ok(Math.abs(wheel - back) < 1e-6);
  for (const pinion of [smallA, smallB, smallC, smallD]) assert.ok(Math.abs(pinion + 2 * wheel) < 1e-6);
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

test('the shifted camera keeps each hero and both sides of the wide landmarks in frame on phones', () => {
  const v = new T.Vector3();
  for (const [slug, { start, view }] of lay.stages) {
    const p = lay.P[start];
    for (const aspect of [16 / 9, 4 / 3, 390 / 844, 9 / 20]) {
      const camera = new T.PerspectiveCamera(55, aspect, 0.1, 500);
      paintedView(camera, view.shot, 0, 0, 0);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      const project = (x, y, z) => v.set(x, y, z).project(camera);
      const x = p.x + p.enter[0],
        z = p.z + p.enter[1];
      const feet = project(x, p.y, z).y,
        head = project(x, p.y + 2, z).y;
      const frame = slug + ' at ' + aspect;
      assert.ok(Math.abs(v.x) < 0.001 && feet > -0.9 && feet < -0.05 && head - feet > 0.11, frame);
      const visible = (...at) => {
        const { x, y, z } = project(...at);
        assert.ok(z > -1 && z < 1 && Math.abs(x) < 0.98 && Math.abs(y) < 0.95, frame + ' at ' + at + ': ' + [x, y, z]);
      };
      if (p.role === 'pages') for (const side of [-1, 1]) visible(p.x + side * 14, p.y + 5, p.z - 19);
      if (p.role === 'foot') for (const bell of count('foot', 'Bell')) visible(...bell.local(0, 3, 0));
      if (p.role === 'solo') for (const shard of count('mirrors', 'Shard')) visible(...shard.local(0, 1, 0));
      if (p.role === 'keys') for (const station of count('keys', 'Keys')) visible(...station.local(0, 0.65, 0));
      if (p.role === 'evensong') visible(...count('evensongLoft', 'Rose')[0].local(0, 5.4, 0));
    }
  }
});

test('the route seals point along the next crossing and sit flat outside the five fighting circles', () => {
  const tiles = thresholds(lay);
  assert.equal(tiles.length, 13);
  assert.deepEqual(
    tiles.slice(0, 6).map(t => t.mark),
    ['pipes', 'pipes', 'pipes', 'peal', 'peal', 'peal']
  );
  for (const { mark, x, z, d, r, y } of tiles) {
    const id = mark + ' at ' + [x, z];
    assert.ok(clear(x, z, 0.89 * r), id);
    assert.ok(
      lay.P.every(p => !p.boss || Math.hypot(x - p.x, z - p.z) > COURT + r),
      id
    );
    assert.ok(
      lay.B.some(b => b.d === d && Math.abs((x - b.A[0]) * d[1] - (z - b.A[1]) * d[0]) < 0.01),
      id
    );
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      const h = lay.ground(x + r * Math.cos(a), z + r * Math.sin(a));
      assert.ok(Math.abs(y - h) < 0.001, id);
    }
  }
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
