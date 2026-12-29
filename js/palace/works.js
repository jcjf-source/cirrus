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

const geometry = model => (model?.isBufferGeometry ? model : model?.build());

function arrange(
  w,
  parts,
  { name, full, mat, places, cut = 0.105, middleModel, far, cast = true, reach = 365, detail = 1, cutaway }
) {
  if (!full.boundingSphere) full.computeBoundingSphere();
  const bounds = places.map(m => full.boundingSphere.clone().applyMatrix4(m));
  const middle = geometry(middleModel?.(full)) || (full.index.count > 1200 && reducedModel(full, cut, true)) || full;
  const low = geometry(far?.(full)) || (full.index.count > 300 && reducedModel(full, cut * 2.95, true)) || middle;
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
  // Panning within a bay often leaves most of the instance lists
  // unchanged. Retain their order and avoid re-uploading those buffers.
  const order = batches.map(() => new Int32Array(places.length).fill(-1));
  const changed = batches.map(() => false);
  const lo = batches.indexOf(near),
    mi = batches.indexOf(mid),
    hi = batches.indexOf(distant);
  parts.push((frustum, eye, range) => {
    const limit = range * detail;
    changed.fill(false);
    for (const m of batches) m.count = 0;
    for (let i = 0; i < bounds.length; i++) {
      const b = bounds[i];
      if (!frustum.intersectsSphere(b)) continue;
      const d = eye.distanceTo(b.center) - b.radius;
      if (d > reach || cutaway?.(eye, places[i])) continue;
      const group = d < limit ? lo : d < 2.36 * limit ? mi : hi;
      const m = batches[group],
        slot = m.count++;
      if (order[group][slot] === i) continue;
      changed[group] = true;
      order[group][slot] = i;
      m.setMatrixAt(slot, places[i]);
    }
    for (let j = 0; j < batches.length; j++) {
      const m = batches[j];
      m.visible = m.count > 0;
      // An inspector can raycast a batch after the camera has turned.
      // Its cached union only describes the previous list of instances.
      if (changed[j] || m.count !== m.userData.previousCount) {
        m.boundingSphere = m.boundingBox = null;
        m.userData.previousCount = m.count;
      }
      if (changed[j]) m.instanceMatrix.needsUpdate = true;
    }
  });
}

// A distant church or armour press can still be seen through ten
// arches. Keep its outline in one draw. Nearby, all the original carved
// pieces retain their own culling bounds. Parcels share one position
// buffer, so this also works after the world splits up a large mesh.
function vistas(w, carvings, parts) {
  const replacements = new Map();
  for (const mesh of carvings) {
    if (mesh.parent !== w.g || mesh.children.length) continue;
    const full = mesh.geometry;
    const low = reducedModel(full, mesh.userData.cell ?? 0.329, true);
    if (!low) continue;
    // Reserve a single finite draw range. Otherwise the world can split
    // a large proxy too, leaving just one of its parcels under this switch.
    low.setDrawRange(0, low.index.count);
    const far = new T.Mesh(low, mesh.material);
    far.name = mesh.name + ' · distant';
    far.receiveShadow = mesh.receiveShadow;
    far.visible = false;
    mesh.updateMatrix();
    far.matrixAutoUpdate = false;
    far.matrix.copy(mesh.matrix);
    far.matrixWorldNeedsUpdate = true;
    w.g.add(far);
    if (!full.boundingSphere) full.computeBoundingSphere();
    const bounds = full.boundingSphere.clone().applyMatrix4(mesh.matrix);
    replacements.set(full.attributes.position, { near: [], far, bounds });
  }
  let scanned = false;
  parts.push((frustum, eye, range) => {
    if (!scanned) {
      for (const m of w.g.children) {
        if (!m.isMesh || m.castShadow || m.isInstancedMesh) continue;
        replacements.get(m.geometry.attributes.position)?.near.push(m);
      }
      scanned = true;
    }
    for (const { far, near, bounds } of replacements.values()) {
      // The static shadow must have its own copy before the original
      // can be hidden. Leave a small overlap to suppress flicker.
      if (!near.length) continue;
      const d = eye.distanceTo(bounds.center) - bounds.radius;
      const away = d > Math.max(58, 1.812 * range) + (far.visible ? -3 : 3);
      if (away === far.visible) continue;
      far.visible = away;
      for (const m of near) m.visible = !away;
    }
  });
}

export function workshop(w, editable = false) {
  const stock = new Map(),
    parts = [],
    carvings = [],
    motion = [];
  const view = new T.Matrix4(),
    frustum = new T.Frustum();
  function repeat(name, make, m, options = {}) {
    if (!stock.has(name)) {
      const full = geometry(make());
      stock.set(name, { name, full, mat: options.mat ?? propMat(), places: [], ...options });
    }
    const piece = stock.get(name);
    if (!editable) {
      piece.places.push(m);
      return;
    }
    // The workshop keeps one object per placement with linked mesh
    // data. Preserve its local pivot, rotation and non-uniform scale.
    const mesh = new T.Mesh(piece.full, piece.mat);
    mesh.name = name;
    mesh.castShadow = piece.cast !== false;
    mesh.receiveShadow = true;
    m.decompose(mesh.position, mesh.quaternion, mesh.scale);
    w.g.add(mesh);
  }
  function finish() {
    for (const item of stock.values()) arrange(w, parts, item);
    vistas(w, carvings, parts);
    const previous = new T.Matrix4();
    let level;
    w.detail = camera => {
      camera.updateMatrixWorld();
      view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      if (previous.equals(view) && level === w.rich) return;
      previous.copy(view);
      level = w.rich;
      frustum.setFromProjectionMatrix(view);
      const range = (w.rich ? 16.218 : 9.21) / Math.tan((camera.fov * Math.PI) / 360);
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
    if (cast && (!mat || mat.map === propMat().map) && m.geometry.index.count > 11999) carvings.push(m);
    return m;
  }
  function contact(p, x, z, r, strength = 0.68, d = r, a = 0, y = 0) {
    shade(w, p.x + x, p.y + y, p.z + z, r, d, a, strength);
  }
  // Join the footprints of adjacent pieces where their gap is too
  // narrow to enter. The visible pieces already cast shadows and
  // constrain the camera, so only the player's footprint needs this.
  function join(p, x, z, width, depth) {
    block(p, x, z, width, depth, 0, 0, 0);
  }
  return { w, repeat, finish, block, join, model, contact, motion, detail: parts };
}
