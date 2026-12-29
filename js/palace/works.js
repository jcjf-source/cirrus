// Draw many instances of each carving, keeping a different set for the
// sun. Splitting the shadow by location lets a close shadow pass reject
// entire galleries. Changing the eye's detail never changes the shadow.
import { T, CASTER, TAU } from '../gfx.js';
import { propMat } from '../props.js';
import { lots } from '../parcel.js';
import { reducedModel } from '../thrift.js';
import { put } from '../terrace_parts.js';
import { blocksSight } from '../realm_stone.js';
import { frame } from './stone.js';
import { obstacle } from './bounds.js';

const { cos, sin, max, min, hypot } = Math;
const shadow = new T.MeshBasicMaterial();

function shade(w, x, y, z, width, depth, yaw, strength) {
  const at = frame(x, y + 0.048, z, yaw);
  const tone = w.pal.shade ?? [0.033, 0.022, 0.036];
  for (let i = 0; i < 12; i++) {
    const a = (TAU * i) / 12,
      b = (TAU * (i + 1)) / 12;
    w.aoP.push(...at(0, 0, 0), ...at(width * cos(b), 0, depth * sin(b)), ...at(width * cos(a), 0, depth * sin(a)));
    w.aoC.push(...tone, strength, ...tone, 0, ...tone, 0);
  }
}

function arrange(w, parts, { name, full, mat, places, cut = 0.105, far, cast = true, reach = 365 }) {
  if (!full.boundingSphere) full.computeBoundingSphere();
  const bounds = places.map(m => full.boundingSphere.clone().applyMatrix4(m));
  const middle = (full.index.count > 1200 && reducedModel(full, cut, true)) || full;
  const low = far?.().build() || (full.index.count > 300 && reducedModel(full, cut * 2.95, true)) || middle;
  const models = [...new Set([full, middle, low])];
  // Each reduced copy belongs to this visit. Only propGeo's original
  // painted armour belongs to the global cache.
  for (const g of models) if (g !== full) g.userData.keep = false;
  const batches = models.map(g => {
    const m = new T.InstancedMesh(g, mat, places.length);
    m.name = name;
    m.frustumCulled = false;
    m.receiveShadow = true;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    m.count = 0;
    w.g.add(m);
    return m;
  });
  const [near, mid, distant] = [full, middle, low].map(g => batches[models.indexOf(g)]);
  if (cast) {
    const figure = far ? low : middle;
    const xs = bounds.map(b => b.center.x),
      zs = bounds.map(b => b.center.z);
    for (const ids of lots(places.length, xs, zs, max(4, Math.floor(56000 / figure.index.count)), 1, 35)) {
      const m = new T.InstancedMesh(figure, shadow, ids.length);
      ids.forEach((id, j) => m.setMatrixAt(j, places[id]));
      m.castShadow = true;
      m.layers.set(CASTER);
      m.name = name + ' · shadow';
      w.g.add(m);
    }
  }
  parts.push((frustum, eye, range) => {
    for (const m of batches) m.count = 0;
    for (let i = 0; i < bounds.length; i++) {
      const b = bounds[i];
      if (!frustum.intersectsSphere(b)) continue;
      const d = eye.distanceTo(b.center) - b.radius;
      if (d > reach) continue;
      const m = d < range ? near : d < 2.36 * range ? mid : distant;
      m.setMatrixAt(m.count++, places[i]);
    }
    for (const m of batches) {
      m.visible = m.count > 0;
      if (m.visible) m.instanceMatrix.needsUpdate = true;
    }
  });
}

export function workshop(w) {
  const stock = new Map(),
    parts = [],
    motion = [];
  const view = new T.Matrix4(),
    frustum = new T.Frustum();
  function repeat(name, make, m, options = {}) {
    if (!stock.has(name)) {
      const model = make(),
        full = model.isBufferGeometry ? model : model.build();
      stock.set(name, { name, full, mat: options.mat ?? propMat(), places: [], ...options });
    }
    stock.get(name).places.push(m);
  }
  function finish() {
    for (const item of stock.values()) arrange(w, parts, item);
    w.detail = camera => {
      camera.updateMatrixWorld();
      frustum.setFromProjectionMatrix(view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      const range = (w.rich ? 20 : 12) / Math.tan((camera.fov * Math.PI) / 360);
      for (const fn of parts) fn(frustum, camera.position, range);
    };
  }
  // The centre and dimensions are local to a landing, including its rise.
  function block(p, x, z, width, depth, yaw = 0, h = 0, strength = 0.7) {
    const u = x + p.x,
      v = z + p.z;
    const body = obstacle(u, v, width, depth, yaw);
    w.solids.push(body);
    if (strength) shade(w, u, p.y, v, width * 0.87 + 0.45, depth * 0.85 + 0.45, yaw, strength);
    if (h > 0) {
      const swap = depth > width;
      const a = swap ? yaw + Math.PI / 2 : yaw;
      const r = max(0.38, min(width, depth) * 0.51);
      const span = max(width, depth) - 2 * r,
        count = 1 + Math.ceil(max(0, span) / (1.45 * r));
      for (let i = 0; i < count; i++) {
        const dx = count === 1 ? 0 : span * (i / (count - 1) - 0.5);
        blocksSight(w, u + cos(a) * dx, v - sin(a) * dx, hypot(r, span / (2 * count)), h);
      }
    }
    return body;
  }
  function model(p, name, kit, x = 0, y = 0, z = 0, a = 0, cast = true, mat) {
    const m = put(w, kit, p.x + x, p.y + y, p.z + z, a, cast, mat);
    m.name = p.stop + ' · ' + name;
    return m;
  }
  function contact(p, x, z, r, strength = 0.68, d = r, a = 0, y = 0) {
    shade(w, p.x + x, p.y + y, p.z + z, r, d, a, strength);
  }
  return { w, repeat, finish, block, model, contact, motion };
}
