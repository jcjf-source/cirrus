import test from 'node:test';
import assert from 'node:assert/strict';
import { skies } from '../js/realm_skies.js';
import { paintedView } from '../js/lookout.js';
import { COURT, GATE } from '../js/palace/route.js';
import { footpaths } from '../js/palace/directions.js';
import { doorAngle, THICK } from '../js/palace/hinge.js';

// Build the whole walk from the shipped mesh data without a WebGL device.
// Only the texture readback and the asynchronous image notification are
// simulated. The same world, static geometry and hinges run in the game.
const context = new Proxy(
  {},
  {
    get(_, key) {
      return key === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8Array(w * h * 4) }) : () => context;
    },
  }
);
const prior = globalThis.document,
  picture = globalThis.Image;
globalThis.document = { createElement: () => ({ getContext: () => context }) };
globalThis.Image = class {
  set src(path) {
    queueMicrotask(() => this.onload());
  }
};
const { build } = await import('../js/palace/build.js');
const { fetchProps } = await import('../js/realmprops.js');
const { T, CASTER } = await import('../js/gfx.js');
const { workshop } = await import('../js/palace/works.js');
const { parcels } = await import('../js/parcel.js');
const { thrift } = await import('../js/thrift.js');
const { propMat, place } = await import('../js/props.js');
const { press } = await import('../js/palace/press.js');
const { World } = await import('../js/world.js');
const { plan } = await import('../js/palace/route.js');
const { stagesFor } = await import('../js/realm_stages.js');
const lay = plan(stagesFor('ivory'), 'causeway');
const { P, B } = lay;
const w = Object.assign(Object.create(World.prototype), {
  lay,
  solids: [],
  g: new T.Group(),
  pal: skies.ivory,
  aoP: [],
  aoC: [],
  lamps: [],
  halos: [],
  anim: [],
  glow: new T.MeshBasicMaterial(),
  fog: {},
  time: { value: 0 },
  push: { value: new T.Vector3() },
  rich: true,
});
const owners = new Map(),
  scenes = new Map();
try {
  if (!(await fetchProps('ivory'))) throw Error('missing armour');
  w.setting = build(w);
  for (const p of P) {
    const at = w.g.children.length,
      count = w.solids.length;
    w.setting.island(p);
    for (const body of w.solids.slice(count)) owners.set(body, p.role);
    scenes.set(p.role, w.g.children.slice(at));
  }
  for (const b of B) w.setting.bridge(b);
  w.setting.horizon();
  w.g.updateMatrixWorld();
} finally {
  if (prior) globalThis.document = prior;
  else delete globalThis.document;
  if (picture) globalThis.Image = picture;
  else delete globalThis.Image;
}

const { dressedGuard } = await import('../js/palace/armour.js');
const { plinth } = await import('../js/palace/guard.js');
const { shaft } = await import('../js/palace/bays.js');
const { balanceFrame } = await import('../js/palace/balance.js');
const { portal, gateTower, towerScale, towerOffset } = await import('../js/palace/gatehouse.js');
const { SIGNS } = await import('../js/palace/witness.js');
const { propGeo } = await import('../js/realmprops.js');
const { swornKnight, seat } = await import('../js/ivory_models.js');

const close = (a, b, margin = 1e-5) => assert.ok(Math.abs(a - b) < margin, a + ' vs ' + b);
const point = (x, z) => ({ x, z });
const bound = m => new T.Box3().setFromObject(m, true);
const player = w.push.value;
const box = new T.Box3();
const checkSize = (g, scale, dims, tolerance = 0.016) => {
  g.computeBoundingBox();
  const actual = g.boundingBox.getSize(new T.Vector3()).multiplyScalar(scale).toArray();
  actual.forEach((v, i) => close(v, dims[i], tolerance));
};
function move(x, z) {
  player.set(x, lay.ground(x, z), z);
  w.setting.track(player);
  w.g.updateMatrixWorld();
}
function inventory(name, [x, y, z] = [0, 283, 0]) {
  const camera = new T.PerspectiveCamera(104, 1, 0.2, 612);
  camera.position.set(x, y, z);
  camera.lookAt(x, 0, z);
  w.detail(camera);
  const matrices = [];
  for (const m of w.g.children)
    if (m.name === name && m.visible) {
      for (let i = 0; i < m.count; i++) {
        const mat = new T.Matrix4();
        m.getMatrixAt(i, mat);
        matrices.push(mat);
      }
    }
  return matrices;
}

test('the A, B and C modules take the actual guards, six steps and balance at the supplied scale', () => {
  checkSize(plinth().build(), 1, [8, 0.45, 4.4]);
  checkSize(shaft().build(), 1, [2, 15, 3]);
  checkSize(balanceFrame().build(), 1, [12, 11, 4.4]);
  checkSize(propGeo('ivoryKnight'), 0.78, [2.704, 2.873, 3.049]);
  checkSize(swornKnight().build(), 1.056, [1.62, 2.735, 2.16]);
  checkSize(seat().build(), 1, [10.86, 12.5, 6.66]);
  const name = lay.byRole.seat.stop + ' · 01 · empty chair';
  checkSize(w.g.getObjectByName(name).geometry, 1, [10.86, 12.5, 6.66]);
});

test('both ends of every open bay meet one shared capital at the spring', () => {
  const spring = (m, x = 0) => new T.Vector3(x, 9, 0).applyMatrix4(m);
  const pillars = inventory('B · clustered pier').map(m => spring(m));
  const arches = inventory('B · open arch');
  assert.ok(arches.length > 100);
  for (const m of arches)
    for (const x of [-4, 4]) {
      const end = spring(m, x);
      const matches = pillars.filter(p => p.distanceTo(end) < 0.02);
      assert.equal(matches.length, 1, 'pillar at ' + end.toArray().join(', '));
    }
});

test('the built walk has no broken buffers, missing faces or non-finite normals', () => {
  const seen = new Set();
  w.g.traverse(m => {
    const g = m.geometry;
    if (!g || seen.has(g)) return;
    seen.add(g);
    const n = g.attributes.position.count;
    assert.ok(n > 0, m.name);
    for (const [name, a] of Object.entries(g.attributes)) {
      if (a.isInstancedBufferAttribute) continue;
      assert.equal(a.count, n, m.name + ' · ' + name);
      assert.ok(!a.array.some(v => !Number.isFinite(v)), m.name + ' · ' + name);
    }
    if (g.index) {
      assert.equal(g.index.count % 3, 0, m.name);
      assert.ok(!g.index.array.some(i => i >= n), m.name);
    }
  });
  assert.ok(w.aoP.length && w.aoP.every(Number.isFinite));
  assert.equal(w.aoP.length * 4, w.aoC.length * 3);
});

test('independently culled ridges meet at every seam and the supporting piers disappear into the cloud sea', async () => {
  const { SEA } = await import('../js/sky.js');
  const shared = new T.Vector3();
  for (const name of ['Ice and scree', 'The high pass']) {
    const sections = w.g.children.filter(m => m.name === name);
    assert.ok(sections.length > 1);
    // Both endpoints of a boundary column and every sample in between
    // must be shared, including across the 360 degree seam.
    for (let i = 0; i < sections.length; i++) {
      const a = sections[i].geometry.attributes.position;
      const b = sections[(i + 1) % sections.length].geometry.attributes.position;
      const points = new Set();
      const key = (v, j) => shared.fromBufferAttribute(v, j).toArray().join(',');
      for (let j = 0; j < a.count; j++) points.add(key(a, j));
      const common = [];
      for (let j = 0; j < b.count; j++) if (points.has(key(b, j))) common.push(b.getY(j));
      assert.ok(common.length > 2 && Math.min(...common) < SEA && Math.max(...common) > SEA, name);
    }
  }
  const highest = Math.max(...P.map(p => p.y));
  for (const mesh of w.g.children.filter(m => m.name === 'Vault pier')) {
    mesh.geometry.computeBoundingBox();
    assert.ok(mesh.geometry.boundingBox.min.y + highest < SEA);
  }
});

test('every objective has a flat 33 m disc, including vacant places, open grilles and all five courts', () => {
  for (const p of P) {
    const [dx, dz] = p.enter;
    move(p.x + dx, p.z + dz);
    assert.deepEqual(w.clampPos(point(player.x, player.z)), point(player.x, player.z), p.role);
    if (!p.main) continue;
    for (const s of w.solids) {
      const d = s.distance(p.x, p.z);
      assert.ok(d >= 18.5, p.role + ' meets ' + owners.get(s) + ' at ' + d.toFixed(2) + ' m');
    }
    for (let i = 0; i < 120; i++) {
      const a = (i * Math.PI) / 60,
        x = p.x + COURT * Math.sin(a),
        z = p.z + COURT * Math.cos(a);
      close(lay.ground(x, z), p.y);
      assert.deepEqual(w.clampPos(point(x, z)), point(x, z), p.role);
    }
  }
});

test('full width of each bridge and the first three metres of its landings are clear in both directions', () => {
  for (const b of B) {
    const label = P[b.a].role + ' to ' + P[b.b].role;
    const [u, v] = b.d;
    for (const direction of [-1, 1]) {
      const n = Math.ceil((b.s1 - b.s0 + 6) * 3);
      for (let j = 0; j <= n; j++) {
        const t = b.s0 - 3 + ((b.s1 - b.s0 + 6) * (direction === 1 ? j : n - j)) / n;
        const x = b.A[0] + u * t,
          z = b.A[1] + v * t;
        move(x, z);
        for (let i = -6; i <= 6; i++) {
          const off = ((b.w - 0.5) * i) / 6,
            pos = point(x + v * off, z - u * off);
          const out = w.clampPos({ ...pos });
          assert.ok(Math.hypot(out.x - pos.x, out.z - pos.z) < 1e-6, label + ' at ' + JSON.stringify(pos));
        }
      }
    }
  }
});

test('the braid crosses every covered bridge in the same direction and wraps both sides of stair noses', () => {
  let staircases = 0;
  for (const b of B) {
    if (!b.carpet) continue;
    const label = P[b.a].stop + ' – ' + P[b.b].stop;
    const rug = w.g.getObjectByName('Palace · runner');
    const patch = rug.geometry.userData.patches.find(q => q.name === label + ' · runner');
    assert.ok(patch, label);
    const { first, vertices } = patch,
      { position: v, uv } = rug.geometry.attributes;
    const row = 11,
      last = first + vertices - row;
    const ai = new T.Vector3().fromBufferAttribute(v, first);
    const end = new T.Vector3().fromBufferAttribute(v, last);
    const axis = b.horizontal ? 'x' : 'z';
    const length = (uv.getY(first) - uv.getY(last)) * b.carpet * 1.48;
    close(length, end[axis] - ai[axis], 0.065);
    const sign = Math.sign(length);
    let folds = 0;
    for (let i = first; i <= last; i += row) {
      close(uv.getY(i), uv.getY(i + row - 1));
      assert.ok((uv.getX(i + row - 1) - uv.getX(i)) * sign > 0, label);
      if (i === first) continue;
      assert.ok((uv.getY(i - row) - uv.getY(i)) * sign > 0, label + ' collapsed UV');
      if (Math.abs(v.getY(i) - v.getY(i - row)) > 0.08) {
        folds++;
        const rising = v.getY(i) > v.getY(i - row);
        // Keep the upright cloth downhill of the stone face.
        const along = (v.getX(i) - b.A[0]) * b.d[0] + (v.getZ(i) - b.A[1]) * b.d[1] - b.s0;
        const position = rising ? along : along - (b.s1 - b.s0);
        const offset = position - Math.round(position / 0.32) * 0.32;
        assert.ok((rising ? -1 : 1) * offset > 0.03, label + ' inside the stone');
      }
    }
    if (P[b.a].y !== P[b.b].y) {
      assert.ok(folds >= 8, label);
      staircases++;
    }
  }
  assert.equal(staircases, 10);
});

test('one runner spans the whole palace and uploads only when the visible stitch pattern changes', () => {
  const paving = w.g.getObjectByName('Palace · paving').geometry;
  assert.equal(paving.userData.patches.length, P.length + B.length);
  assert.equal(paving.drawRange.count, paving.index.count);
  const rug = w.g.getObjectByName('Palace · runner'),
    g = rug.geometry;
  const patch = g.userData.patches.find(q => q.name === lay.byRole.nave.stop + ' · runner');
  const camera = new T.PerspectiveCamera(42, 16 / 9, 0.2, 720);
  const frame = (z, target = -40) => {
    camera.position.set(0, 7, z);
    camera.lookAt(0, 0, target);
    w.detail(camera);
    const ix = g.index.array.subarray(0, g.drawRange.count);
    return ix.filter(i => i >= patch.first && i < patch.first + patch.vertices).length;
  };
  const close = frame(-17);
  assert.ok(close > 0 && rug.visible && g.drawRange.count < g.index.count);
  const version = g.index.version;
  assert.equal(frame(-17.001), close);
  assert.equal(g.index.version, version);
  const distant = frame(303);
  assert.ok(distant > 0 && distant < close / 2);
  assert.equal(frame(303, 600), 0);
  assert.ok(!rug.visible && g.drawRange.count === 0);
  assert.equal(frame(-17), close);
  assert.ok(rug.visible);
});

test('paired sockets preserve handedness and there is exactly one absent knight at the royal seal', () => {
  const guards = inventory('Ivory guard');
  const matrices = guards.filter(m => m.elements[14] > 130 && m.elements[14] < 148);
  assert.equal(matrices.length, 7);
  const { seal } = lay.byRole;
  for (const d of [-1, 1]) {
    const yaw = (-d * 34 * Math.PI) / 180;
    for (let i = 0; i < 4; i++) {
      const x = d * 13.5 + (i * 4 - 6) * Math.cos(yaw) + 0.104 * Math.sin(yaw);
      const z = seal.z - 20 - (i * 4 - 6) * Math.sin(yaw) + 0.104 * Math.cos(yaw);
      const matches = matrices.filter(m => Math.hypot(x - m.elements[12], z - m.elements[14]) < 0.001);
      assert.equal(matches.length, d > 0 && i === 1 ? 0 : 1);
    }
  }
  for (const m of [...guards, ...inventory('Sworn guard')]) {
    assert.ok(m.determinant() > 0);
    if (Math.abs(m.elements[12]) < 13 && Math.abs(m.elements[14]) < 47) {
      close(m.elements[10] / m.getMaxScaleOnAxis(), Math.cos((12 * Math.PI) / 180));
    }
  }
  assert.equal(scenes.get('seal').filter(m => m.name.endsWith('the broken clasp')).length, 1);
  assert.equal(scenes.get('sentries').filter(m => m.name.endsWith('the nick')).length, 1);
  assert.equal(inventory('05 · blade screen').length, 3);
});

test('one shield is cut through the right rim and both gauntlets fit the original pose', () => {
  const material = new T.MeshBasicMaterial({ side: T.DoubleSide });
  for (const chipped of [false, true]) {
    const mesh = new T.Mesh(dressedGuard(chipped).build(), material);
    checkSize(mesh.geometry, 1.056, [1.62, 2.735, 2.16]);
    // Test the carved surface in the knight's local frame. Stop before
    // the knee and the shoulder can mask a missing section of metal.
    const front = (x, y) =>
      new T.Raycaster(new T.Vector3(x, y, 2), new T.Vector3(0, 0, -1), 0, 1.245).intersectObject(mesh)[0]?.point.z;
    for (const side of [-1, 1]) {
      assert.equal(front(0.442 * side, 1.251) === undefined, chipped && side > 0);
      assert.ok(front(0.053 * side, 1.557) > 0.93);
    }
    mesh.geometry.dispose();
  }
  material.dispose();
});

test('the three distances for each guard use the same suit, colours and sockets', () => {
  const v = new T.Vector3();
  for (const name of ['Ivory guard', 'Sworn guard']) {
    const models = w.g.children.filter(m => m.name === name).map(m => m.geometry);
    assert.equal(models.length, 3);
    const [original, mid, far] = models;
    assert.ok(far.index.count < mid.index.count && mid.index.count < original.index.count / 2);
    original.computeBoundingBox();
    for (const g of [mid, far]) {
      for (const [key, a] of Object.entries(original.attributes)) assert.equal(g.attributes[key], a, key);
      const bounds = new T.Box3();
      for (const i of g.index.array) bounds.expandByPoint(v.fromBufferAttribute(g.attributes.position, i));
      assert.ok(bounds.min.distanceTo(original.boundingBox.min) < 0.16, name + ' · foot');
      assert.ok(bounds.max.distanceTo(original.boundingBox.max) < 0.16, name + ' · crest');
    }
  }
});

test('the joined stands leave one passage and both crossed standards keep the cloth inside the allotted span', () => {
  const { parade, fan } = lay.byRole;
  const stands = inventory('02 · muster stand');
  assert.equal(stands.length, 5);
  const expected = [
    [-22.5, -12],
    [-22.5, 0],
    [-22.5, 12],
    [22.5, -12],
    [22.5, 12],
  ];
  for (const [x, z] of expected) {
    const found = stands.find(m => Math.hypot(m.elements[12] - parade.x - x, m.elements[14] - parade.z - z) < 0.001);
    assert.ok(found);
    close(found.elements[8], -Math.sign(x));
  }
  checkSize(w.g.getObjectByName('02 · muster stand').geometry, 1, [12, 6, 6]);
  const poles = inventory('04 · standard fan');
  assert.equal(poles.length, 2);
  for (const m of poles) {
    const [x, , z] = m.elements.slice(12);
    close(Math.abs(x - fan.x), 14);
    close(z - fan.z, 18);
    close(m.elements[8], -Math.sign(x - fan.x) * Math.sin((38 * Math.PI) / 180));
  }
  const pennants = w.g.getObjectByName('04 · standard fan').geometry;
  checkSize(pennants, 1, [10, 14, 5]);
  // The main wind and the faster ripple can add constructively.
  const { position, sway } = pennants.attributes;
  let flowing = 0;
  for (let j = 0; j < position.count; j++) {
    const s = sway.getX(j);
    if (s <= 0) continue;
    flowing++;
    assert.ok(Math.abs(position.getX(j)) + 0.392 * s <= 5);
    assert.ok(Math.abs(position.getZ(j)) + 0.2 * s <= 2.5);
    assert.ok(position.getY(j) > 3.1);
  }
  assert.ok(flowing > 100);
});

test('blade cages fit the gallery. Every grille swings clear and the absent row keeps its sockets', () => {
  const full = name => w.g.children.find(m => m.name === name).geometry;
  checkSize(full('05 · blade screen'), 1, [14, 15, 4], 0.02);
  checkSize(full('06 · rail and drapes'), 1, [8, 1.923, 0.842]);
  checkSize(full('06 · judge box'), 1, [4, 5, 4]);
  assert.equal(inventory('06 · rail and drapes').length, 9);
  const doors = scenes.get('blades').filter(m => m.name.endsWith('swinging grille'));
  assert.equal(doors.length, 3);
  for (const door of doors) {
    move(0, 0);
    const shut = door.rotation.y;
    const { x, z } = door.position;
    move(x, z);
    close(shut - door.rotation.y, (110 * Math.PI) / 180);
    move(0, 0);
    close(door.rotation.y, shut);
  }
  const banks = [...inventory('Longsword', [74, 90, -72]), ...inventory('Arming sword', [74, 90, -72])];
  // Three cases, 45 positions per case, three solitary gaps and
  // five bare mounts in a row at the western service grille.
  assert.equal(banks.length, 127);
});

test('the coloured panes project onto the chapel floor and the travelling altar stays behind the rail', () => {
  const lights = scenes.get('chapel').filter(m => m.name.endsWith('light through the lead'));
  const { chapel: p } = lay.byRole;
  assert.equal(lights.length, 3);
  for (const m of lights) {
    const b = bound(m);
    close(b.min.y, p.y + 0.055);
    close(b.max.y, p.y + 0.055);
    assert.ok(b.min.x > p.x - p.width / 2 && b.max.x < p.x + p.width / 2);
    assert.ok(b.min.z > p.z - p.depth / 2 && b.max.z < p.z + p.depth / 2);
  }
  const altar = bound(w.g.getObjectByName(p.stop + ' · travelling altar'));
  close(altar.max.x - altar.min.x, 3.5, 0.021);
  assert.ok(altar.min.z > p.z + 20.4);
});

test('the door leaves clear each other all the way from the scarred face to the 13.6 m opening', () => {
  const leaves = [];
  w.g.traverse(m => {
    if (m.name.includes(' leaf')) leaves.push(m);
  });
  assert.equal(leaves.length, 2);
  const [west, east] = leaves;
  const swept = new T.Box3();
  assert.ok(east.name.includes('bronze'));
  for (let j = 0; j <= 90; j++) {
    const z = GATE - 19 + (13 * j) / 90;
    move(0, z);
    close(east.rotation.y, Math.PI + doorAngle(z));
    close(west.rotation.y, Math.PI - doorAngle(z));
    const a = bound(east),
      b = bound(west);
    assert.ok(a.min.x > b.max.x);
    swept.union(a).union(b);
  }
  // Enclose even the swing between samples. The furthest edge is the
  // rounded stile, just short of 7 m measured from its pivot.
  swept.expandByScalar(0.008);
  const bounds = new T.Box3();
  const tri = new T.Triangle();
  function masonry(g, m) {
    const ix = g.index.array;
    for (let i = 0; i < ix.length; i += 3) {
      tri.setFromAttributeAndIndices(g.attributes.position, ix[i], ix[i + 1], ix[i + 2]);
      for (const v of [tri.a, tri.b, tri.c]) bounds.expandByPoint(v.applyMatrix4(m));
      assert.ok(!swept.intersectsTriangle(tri), 'stonework inside the swing');
    }
  }
  const surround = w.g.getObjectByName(lay.byRole.doors.stop + ' · 08 · portal');
  masonry(surround.geometry, surround.matrixWorld);
  for (const detail of [0, 1, 2]) {
    const tower = gateTower(detail).build();
    for (const d of [-1, 1]) masonry(tower, place(d * towerOffset, 0, GATE + 3, 0, [towerScale, 1, 1]));
  }
  const size = bounds.getSize(new T.Vector3());
  close(size.x, 30);
  close(size.y, 22, 0.005);
  close(size.z, 10);
  const width = bound(east).min.x - bound(west).max.x;
  assert.ok(width >= 13.599);
  assert.ok(w.solids.filter(b => owners.get(b) === 'doors').every(b => b.distance(0, GATE + 5) > 5.9));
  move(0, GATE - 22);
  close(east.rotation.y, Math.PI);
});

test('both leaves keep their full span and their hinges when the fine chasing drops out', () => {
  const camera = new T.PerspectiveCamera(51, 1.7, 0.5, 420);
  const leaves = [];
  w.g.traverse(m => {
    if (m.name.includes(' leaf')) leaves.push(m);
  });
  assert.equal(leaves.length, 2);
  move(0, GATE - 13);
  for (const range of [24, 112, 24]) {
    camera.position.set(0, 7, GATE - range);
    camera.lookAt(0, 7, GATE);
    w.detail(camera);
    for (const { geometry: g, rotation, position } of leaves) {
      const n = g.drawRange.count;
      if (range > 100) assert.ok(n > 0 && n < g.index.count / 2);
      else assert.equal(n, g.index.count);
      close(rotation.y, Math.PI + Math.sign(position.x) * doorAngle(player.z));
      const visible = new T.Box3(),
        v = new T.Vector3();
      for (let i = 0; i < n; i++) visible.expandByPoint(v.fromBufferAttribute(g.attributes.position, g.index.getX(i)));
      const span = visible.getSize(v);
      assert.ok(span.x > 6.99 && span.y > 14.74 && span.z <= Math.fround(THICK));
    }
  }
});

test('the six open vaults under the stalls fit the bench, steps and opposed masks in one 16 by 9 by 6 m bay', () => {
  const p = lay.byRole.jury;
  const [tiers, chair] = ['vaulted stalls', 'the crimson chair'].map(label =>
    w.g.getObjectByName(p.stop + ' · 10 · ' + label)
  );
  const size = bound(tiers).union(bound(chair)).getSize(new T.Vector3());
  close(size.x, 16, 0.008);
  close(size.y, 9, 0.008);
  close(size.z, 6, 0.008);
  // From the foot of the steps a ray at ankle height passes the
  // outside arch before meeting the masonry at the rear.
  for (const d of [-1, 1])
    for (const x of [3.315, 4.736, 6.127]) {
      const eye = new T.Vector3(p.x + d * x, p.y + 0.284, p.z + 20);
      const ray = new T.Raycaster(eye, new T.Vector3(0, 0, 1));
      const [back] = ray.intersectObject(tiers, false);
      assert.ok(back?.distance > 1.856 && back.distance < 5.94, x + ' at ' + back?.distance);
    }
  const twins = inventory('10 · silent jurors');
  assert.equal(twins.length, 4);
});

test('the verdict board has 64 flush marble centres at two metre pitch', () => {
  const p = lay.byRole.board;
  const board = w.g.getObjectByName(p.stop + ' · marquetry');
  const ray = new T.Raycaster();
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++) {
      ray.set(new T.Vector3(p.x + 2 * i - 7, p.y + 2, p.z + 2 * j - 7), new T.Vector3(0, -1, 0));
      const [hit] = ray.intersectObject(board, false);
      close(hit.point.y, p.y + 0.0125);
      const colours = board.geometry.attributes.color;
      assert.equal(colours.getX(hit.face.a) > 0.4, (i + j) % 2 === 1);
    }
});

test('the reflecting surface follows the three raised floors and fades on the crossing between them', () => {
  const { gauge, board, jury, seat } = lay.byRole;
  const at = w.setting.reflectionAt;
  for (const p of [gauge, board, jury]) {
    assert.deepEqual(at(p), { level: p.y, strength: 1 });
    const floor = scenes.get(p.role).find(m => m.name.endsWith('marquetry'));
    assert.ok(floor?.material.defines.POLISH);
    assert.ok(floor.receiveShadow && !floor.castShadow);
  }
  assert.equal(at(seat).strength, 0);
  assert.equal(at({ x: board.x, z: board.z + 16 }).strength, 0.5);
  assert.equal(at({ x: board.x, z: board.z + 21 }).strength, 0);
  assert.equal(at({ x: jury.x, z: jury.z - 29.04 }).strength, 0);
});

test('the lance and gable frame the royal balance within the measured envelope', () => {
  const p = lay.byRole.gauge;
  const frame = inventory('C · balance frame').find(m => Math.abs(m.elements[12] - p.x) < 0.001);
  assert.ok(frame);
  close(frame.elements[14], p.z + 23);
  close(frame.getMaxScaleOnAxis(), 1.31);
  const kit = bound(w.g.getObjectByName(p.stop + ' · 07 · gable'));
  const rule = bound(w.g.getObjectByName(p.stop + ' · 07 · lance and rule'));
  const { x, y, z } = kit.union(rule).getSize(new T.Vector3());
  close(x, 20, 0.012);
  close(y, 16, 0.012);
  close(z, 7, 0.012);
  assert.ok(rule.min.z - p.z > 19.4);
});

test('both balances keep the pans upright and clear of the sill and piers through both extrema', () => {
  for (const [role, size, phase, enlarge] of [
    ['gauge', 1.61, 0, 1.31],
    ['jury', 1.23, 1.7, 1],
  ]) {
    const p = lay.byRole[role];
    const find = name => w.g.getObjectByName(p.stop + ' · ' + name);
    const beam = find('beam'),
      pans = [find('left pan'), find('right pan')];
    close(beam.position.y - p.y, size * 6.2);
    const cam = new T.PerspectiveCamera(45, 1.77, 0.5, 420);
    for (const range of [18, 134, 18]) {
      cam.position.copy(beam.position);
      cam.position.z -= range;
      cam.lookAt(beam.position);
      w.detail(cam);
      for (const node of [beam, ...pans]) {
        const g = node.children[0].geometry;
        if (range === 18) assert.equal(g.drawRange.count, g.index.count);
        else assert.ok(g.drawRange.count > 0 && g.drawRange.count < g.index.count);
      }
    }
    const frame = beam.matrixWorld.clone().invert();
    for (let i = -30; i <= 30; i++) {
      const q = (i * Math.PI) / 60;
      for (const update of w.anim) update((q - phase) / Math.sqrt(9.81 / (size * 3.22)), false);
      w.g.updateMatrixWorld();
      close(beam.children[0].rotation.z, Math.sin(q) * 0.157);
      for (const pan of pans) {
        const m = pan.children[0];
        close(m.rotation.z, 0);
        const g = m.geometry;
        if (!g.boundingBox) g.computeBoundingBox();
        box.copy(g.boundingBox).applyMatrix4(frame.clone().multiply(m.matrixWorld));
        assert.ok(Math.max(Math.abs(box.min.x), Math.abs(box.max.x)) * size < 5.5 * enlarge);
        assert.ok((box.min.y + 6.2) * size > 0.221 * enlarge);
      }
    }
  }
});

test('a sign answers only its own witness and walking away extinguishes it', () => {
  const { witnesses: p } = lay.byRole;
  const lights = scenes.get('witnesses').filter(m => m.name.endsWith(' · answer'));
  assert.equal(lights.length, 3);
  for (const {
    name,
    mark: [u, v],
  } of SIGNS) {
    move(p.x + u, p.z + v);
    assert.deepEqual(
      lights.filter(m => m.visible).map(m => m.name),
      [p.stop + ' · ' + name + ' · answer']
    );
  }
  move(p.x, p.z);
  assert.ok(lights.every(m => !m.visible));
});

test('the robing press occupies its six metre bay and both sides are visible to the inspecting camera', () => {
  const p = lay.byRole.harness;
  const cabinet = scenes.get('harness').find(m => m.name.endsWith('12 · the empty press'));
  checkSize(cabinet.geometry, 1, [18, 12, 6], 0.02);
  const v = lay.stages.get(p.stage).view;
  for (const key of ['harness', 'rack', 'braces']) {
    const camera = new T.PerspectiveCamera(40, 16 / 9, 0.2, 420);
    const lens = v.overlook(key);
    lens.frame(camera);
    w.detail(camera);
    const ray = new T.Raycaster();
    ray.setFromCamera({ x: 0, y: 0 }, camera);
    const list = [];
    w.g.traverseVisible(m => {
      if (m.geometry && m.layers.mask === 1) list.push(m);
    });
    const [hit] = ray.intersectObjects(list, false);
    assert.ok(hit?.object === cabinet, key + ' is behind ' + hit?.object.name);
  }
});

test('the four vaulted rooms open from above without hiding their ribs at street level', () => {
  const camera = new T.PerspectiveCamera(40, 1.77, 0.3, 420);
  const matrix = new T.Matrix4();
  for (const role of ['chapel', 'blades', 'harness', 'witnesses']) {
    const p = lay.byRole[role],
      view = lay.stages.get(p.stage).view;
    const count = () => {
      let n = 0;
      for (const m of w.g.children) {
        if (!m.isInstancedMesh || !m.visible || !m.name.startsWith('Groin ribs') || m.layers.mask !== 1) continue;
        for (let i = 0; i < m.count; i++) {
          m.getMatrixAt(i, matrix);
          if (Math.hypot(matrix.elements[12] - p.x, matrix.elements[14] - p.z) < 4) n++;
        }
      }
      return n;
    };
    function inside() {
      camera.position.set(p.x + 4, p.y + 4.31, p.z + 3);
      camera.lookAt(p.x, p.y + 27, p.z);
      w.detail(camera);
      assert.equal(count(), 1, role);
    }
    inside();
    view.overlook().frame(camera);
    w.detail(camera);
    assert.equal(count(), 0, role);
    inside();
  }
});

test('editable pieces share the master mesh and retain independent pivots and nonuniform scale', () => {
  const world = { g: new T.Group() };
  const bench = workshop(world, true);
  const poses = [place(2, 4, 6, 0.53, [1.1, 2, 0.8]), place(-5, 6, 7, -1.2, 1.3, 0.4)];
  for (const matrix of poses) bench.repeat('Mount', plinth, matrix);
  const [a, b] = world.g.children;
  assert.equal(world.g.children.length, 2);
  assert.ok(a.geometry === b.geometry && a.material === b.material && a !== b);
  for (const [i, mesh] of world.g.children.entries()) {
    assert.ok(mesh.isMesh && !mesh.isInstancedMesh && mesh.name === 'Mount');
    mesh.updateMatrix();
    mesh.matrix.elements.forEach((v, j) => close(v, poses[i].elements[j]));
  }
  b.position.x = 42;
  close(a.position.x, 2);
});

test('the distant armour press replaces every near piece and never doubles its shadow', () => {
  const world = { g: new T.Group(), rich: true };
  const atelier = workshop(world);
  const p = { stop: 'Press', x: 34, y: 2, z: 48 };
  const original = atelier.model(p, 'oak', press());
  atelier.repeat('Pair', plinth, place(34, 2, 51));
  atelier.finish();
  Array.from(thrift(world.g, 3400, 0.16));
  Array.from(parcels(world.g, [propMat()]));
  world.g.updateMatrixWorld();
  const pieces = world.g.children.filter(m => m.name === original.name);
  const proxy = world.g.getObjectByName('Press · oak · distant');
  assert.ok(pieces.length > 1 && proxy);
  const camera = new T.PerspectiveCamera(49, 1.7, 0.5, 420);
  function frame(z) {
    camera.position.set(34, 7, z);
    camera.lookAt(34, 6, 48);
    world.detail(camera);
  }
  frame(68);
  assert.ok(!proxy.visible && pieces.every(m => m.visible));
  const pair = world.g.children.find(m => m.name === 'Pair' && m.visible);
  assert.equal(pair.count, 1);
  const version = pair.instanceMatrix.version;
  frame(68);
  frame(68.1);
  assert.equal(pair.instanceMatrix.version, version);
  const shadowCount = world.g.children.filter(m => m.visible && m.layers.isEnabled(CASTER)).length;
  assert.ok(shadowCount > 0);
  frame(274);
  assert.ok(proxy.visible && pieces.every(m => !m.visible));
  assert.equal(world.g.children.filter(m => m.visible && m.layers.isEnabled(CASTER)).length, shadowCount);
  assert.ok(proxy.geometry.index.count < original.geometry.index.count * 0.31);
  frame(68);
  assert.ok(!proxy.visible && pieces.every(m => m.visible));
});

test('a large distant portal switches as one complete mesh after spatial partitioning', () => {
  const world = { g: new T.Group(), rich: true };
  const shop = workshop(world);
  const p = { stop: 'Gate', x: 0, y: 0, z: 0 };
  const full = shop.model(p, 'Gable', portal());
  full.userData.cell = 0.193;
  shop.finish();
  Array.from(thrift(world.g, 3400, 0.16));
  Array.from(parcels(world.g, [propMat()]));
  world.g.updateMatrixWorld();
  const coarse = world.g.children.filter(m => m.name === full.name + ' · distant');
  assert.equal(coarse.length, 1);
  const near = world.g.children.filter(m => m.name === full.name);
  assert.ok(near.length > 1);
  const camera = new T.PerspectiveCamera(44, 1.6, 0.5, 430);
  for (const z of [35, 247, 35]) {
    camera.position.set(0, 5, z);
    camera.lookAt(0, 7, 0);
    world.detail(camera);
    assert.ok(near.every(m => m.visible === z < 100));
    assert.equal(coarse[0].visible, z > 100);
    if (z > 100) assert.equal(coarse[0].geometry.drawRange.count, coarse[0].geometry.index.count);
  }
});

test('each side landing and the opposed profiles stay visible when orbiting their Inspect views', () => {
  const subjects = new Map([
    ['roll', 'The roll of eight'],
    ['writs', 'The sealed warrants'],
    ['herald', 'Ceremonial trumpets'],
    ['lances', 'The matched lances'],
    ['pale', 'Judge in ivory'],
    ['onyx', 'Judge in onyx'],
    ['faces', 'the crimson chair'],
  ]);
  const camera = new T.PerspectiveCamera(40, 1366 / 768, 0.2, 420);
  const ray = new T.Raycaster();
  for (const { view, start } of lay.stages.values()) {
    const p = P[start];
    move(p.x + p.enter[0], p.z + p.enter[1]);
    for (const { id } of view.details) {
      if (!subjects.has(id)) continue;
      for (const x of [0, -4, 4]) {
        const lens = view.overlook(id);
        lens.turn(x, 0);
        lens.frame(camera);
        w.detail(camera);
        ray.setFromCamera({ x: 0, y: 0 }, camera);
        const targets = [];
        w.g.traverseVisible(m => {
          if (m.geometry && m.layers.mask === 1) targets.push(m);
        });
        const [hit] = ray.intersectObjects(targets, false);
        assert.ok(hit?.object.name.endsWith(subjects.get(id)), id + ' obscured by ' + hit?.object.name);
        if (id === 'faces') assert.ok(hit.point.y > 7.59, 'the lens is looking into the upholstery');
      }
      subjects.delete(id);
    }
  }
  assert.equal(subjects.size, 0);
});

test('all twelve opening views see the player through the real architecture', () => {
  for (const { start, view } of lay.stages.values()) {
    const p = P[start];
    move(p.x + p.enter[0], p.z + p.enter[1]);
    const camera = new T.PerspectiveCamera(42, 1366 / 768, 0.5, 420);
    paintedView(camera, view.shot, 0, 0, 0);
    w.detail(camera);
    const targets = [];
    w.g.traverseVisible(m => {
      if (m.geometry && m.layers.mask === 1 && m.material.isMeshStandardMaterial) targets.push(m);
    });
    for (const height of [0.55, 1.56]) {
      const dir = player
        .clone()
        .add(new T.Vector3(0, height, 0))
        .sub(camera.position);
      const ray = new T.Raycaster(camera.position, dir.clone().normalize(), 0.14, dir.length() - 0.71);
      const [hit] = ray.intersectObjects(targets, false);
      assert.ok(!hit, p.role + ' looks through ' + hit?.object.name);
    }
  }
});

test('every numbered landing has a walkable route to the other 26, including the offset stairs', () => {
  // The query must not move a door to inspect the other side of it.
  const closed = w.solids.filter(m => m.openBounds);
  const before = closed.map(m => m.distance(m.x + 1, m.z));
  const guide = footpaths(w);
  const opened = Object.assign(Object.create(w), {
    solids: w.solids.map(s => s.openBounds || s),
    rockN: -1,
  });
  const spawn = p => point(p.x + p.enter[0], p.z + p.enter[1]);
  let walked = 0;
  for (const target of P) {
    const route = guide(target.index);
    assert.ok(route, target.stop);
    for (const source of P) {
      if (source === target) continue;
      let here = spawn(source);
      const { points, metres } = route.from(here);
      assert.ok(metres > 0 && metres < 520);
      let total = 0;
      for (const next of points) {
        const length = Math.hypot(next.x - here.x, next.z - here.z);
        total += length;
        const samples = Math.ceil(length / 0.48);
        for (let i = 1; i <= samples; i++) {
          const x = here.x + ((next.x - here.x) * i) / samples;
          const z = here.z + ((next.z - here.z) * i) / samples;
          const at = opened.clampPos(point(x, z), 0.5);
          if (Math.hypot(at.x - x, at.z - z) > 0.0001)
            assert.fail(source.stop + ' to ' + target.stop + ' hit scenery at ' + x + ', ' + z);
        }
        here = next;
      }
      close(metres, total);
      assert.equal(w.platformAt(here.x, here.z), target.index);
      assert.ok(route.from(here).metres < 0.5);
      walked++;
    }
  }
  assert.equal(walked, 702);
  assert.equal(closed.length, 5);
  assert.deepEqual(
    closed.map(m => m.distance(m.x + 1, m.z)),
    before
  );
  assert.equal(guide(-1), undefined);
});

test('directions can start on a bridge or right beside a door', () => {
  const route = footpaths(w)(lay.byRole.seat.index);
  for (const { A, d, s0, s1 } of B) {
    const along = (s0 + s1) / 2;
    const trail = route.from(point(A[0] + d[0] * along, A[1] + d[1] * along));
    assert.ok(trail?.points.length && Number.isFinite(trail.metres));
  }
  const fromSeal = route.from(point(0, GATE + 8));
  assert.ok(fromSeal.points.some(p => p.z < GATE && Math.abs(p.x) < 6));
});

test('a compass in a space too narrow for the main grid leads out round the same side of the rail', () => {
  const guide = footpaths(w);
  const home = guide(lay.byRole.seat.index);
  // Between two ranks, the rear of the western desk, the oratory,
  // a corner of the lists and the bevelled edge at the royal seal.
  for (const [x, z] of [
    [9.929, -28.26],
    [-30.78, -7.078],
    [-123.569, 3.093],
    [98.15, -20.047],
    [-16.648, 186.15],
  ]) {
    let p = w.clampPos(point(x, z));
    const start = home.from(p);
    assert.ok(start, 'No route at ' + x + ', ' + z);
    // A second call in the same position should leave the bearing stable.
    assert.deepEqual(home.from(p), start);
    for (let frame = 0; frame < 64; frame++) {
      move(p.x, p.z);
      const next = home.from(p)?.points[0];
      assert.ok(next, 'Lost route near ' + p.x + ', ' + p.z);
      const u = next.x - p.x,
        v = next.z - p.z;
      const t = Math.min(1, 0.21 / Math.hypot(u, v));
      p = w.clampPos(point(p.x + t * u, p.z + t * v));
    }
    assert.ok(home.from(p).metres < start.metres - 7, 'No progress from ' + x + ', ' + z);
  }
});

test('the compass takes the open side of each finial even when a boot touches the parapet', () => {
  const guide = footpaths(w);
  for (const [x, z, target] of [
    [40.165, -7.133, 'doors'],
    [29.846, 7.144, 'west'],
    [-41.148, 7.15, 'east'],
    [-30.768, -7.066, 'gauge'],
  ]) {
    const route = guide(lay.byRole[target].index);
    for (const pace of [0.08, 0.156, 0.285, 0.386]) {
      let p = w.clampPos(point(x, z));
      const first = route.from(p);
      for (let steps = 0; steps * pace < 16; steps++) {
        const q = route.from(p)?.points[0];
        assert.ok(q, 'Missing turn at ' + JSON.stringify(p));
        const dx = q.x - p.x,
          dz = q.z - p.z;
        const t = Math.min(1, pace / Math.hypot(dx, dz));
        p = w.clampPos(point(p.x + dx * t, p.z + dz * t));
      }
      assert.ok(route.from(p).metres < first.metres - 6, 'Stuck walking towards ' + target + ' at ' + pace);
    }
  }
});

test('walking along the rear parapet cannot slip around the last pier into the crown backing', () => {
  const home = footpaths(w)(lay.byRole.seat.index);
  for (const stride of [0.17, 0.29, 0.347, 0.417, 0.5]) {
    let p = point(-14, -115.15);
    for (let steps = 0; steps * stride < 14; steps++) p = w.clampPos(point(p.x + stride, p.z - 0.17));
    assert.ok(p.x < -10 && home.from(p), 'Entered the closed backing at ' + JSON.stringify(p));
  }
});

test('the narrow joints beside the standards, lance rest and robing stalls cannot hold the player', () => {
  // Probe the far edges too. A roll along a parapet can strike the
  // oblique side of a plinth and be projected towards the joint.
  const { fan, pointer, harness } = lay.byRole;
  for (const d of [-1, 1]) {
    const probes = [
      point(fan.x + 25.15 * d, fan.z - 14.856),
      point(fan.x + 25.15 * d, fan.z - 9.616),
      point(pointer.x + 4 * d, pointer.z + 7.15),
      point(harness.x + 7.281 * d, harness.z - 19.08),
      point(harness.x + 7.281 * d, harness.z + 19.08),
    ];
    for (const p of probes) {
      const at = { ...p };
      for (let i = 0; i < 16; i++) w.clampPos(p);
      const nearest = Math.min(...w.solids.map(s => s.distance(p.x, p.z)));
      assert.ok(nearest >= 0.399, 'Still touching a base after a collision near ' + JSON.stringify(at));
    }
  }
});

test('a diagonal step after a turn keeps the needle on the next aisle', () => {
  const guide = footpaths(w)(lay.byRole.east.index);
  const start = guide.from(point(77.898, -18.723));
  const step = guide.from(point(77.666, -18.604));
  assert.ok(step.metres < start.metres, 'reversed the bearing towards the top of the stairs');
  assert.deepEqual(step.points[0], start.points[0]);
});

test('walking beside the long rail preserves forward motion and stops when pressed straight against it', async () => {
  const { Combat } = await import('../js/combat.js');
  const Walker = Combat(class {});
  const g = new Walker();
  g.world = w;
  const p = (g.p = point(52.992, -9.8));
  function step(mx, mz) {
    p.mx = mx;
    p.mz = mz;
    const x = (p.x += mx / 30);
    const z = (p.z += mz / 30);
    w.clampPos(p);
    g.skirt(p.x - x, p.z - z, 1 / 30);
  }
  for (let i = 0; i < 8; i++) step(7, 0);
  close(p.z, -9.8);
  for (let i = 0; i < 12; i++) step(0.05, 7);
  close(p.x, 52.992);
  close(p.z, -7);
});
