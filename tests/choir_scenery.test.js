import test from 'node:test';
import assert from 'node:assert/strict';
import records from '../js/mesh/sockets_stair.js';
import { stagesFor } from '../js/painted_stages.js';
import { climb, COURT } from '../js/choir/route.js';
import { onFloor } from '../js/footprint.js';

// Exercise the actual carvings, pivots and footprints. Stand in for the
// downloaded mesh sheets, which need a browser, with their socket records.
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

const stages = stagesFor('stair');
const lay = climb(stages, 'first-breath');
const placed = [],
  solids = [];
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
  Object.assign(c, architecture(c), { medallion() {}, light: { window() {} }, tree: fittings(c).tree });
  for (const p of lay.P) {
    role = p.role;
    landmarks[p.stage](c, p);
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
