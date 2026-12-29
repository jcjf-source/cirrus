// A long rail can wind around five islands. Keep a batch for the bays
// close to the camera and at most one more for those in the distance.
import { T, CASTER } from './gfx.js';
import { height, level } from './lift.js';
import { distantModel, detailDistance } from './thrift.js';

const matrix = new T.Matrix4(), eye = new T.Frustum(), bound = new T.Sphere();
const small = /(?:Rail|Bridge|Apron|Newel|Anchor|Cascade|Balcony|Flowers|Tools|Folio|Tapers|Remains|Shard|Wreck)$/;

function batch(mesh, src) {
  const seen = new Int32Array(mesh.count).fill(-1);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;
  let n = 0, changed = false;
  return {
    add(i) {
      if (seen[n] !== i) {
        seen[n] = i;
        mesh.instanceMatrix.array.set(src.subarray(i * 16, i * 16 + 16), n * 16);
        changed = true;
      }
      n++;
    },
    finish() {
      if (changed) mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = (mesh.count = n) > 0;
      n = 0;
      changed = false;
    },
  };
}

function visibleInstances(mesh, name, model) {
  const geometry = mesh.geometry;
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  // The walls already cast the shadow of their own sides. A second
  // full-resolution pass for the trim on those walls adds little.
  if (small.test(name)) mesh.castShadow = false;
  if (mesh.castShadow && model) {
    // A moving list of visible instances invalidates the whole cached
    // shadow. Let the still, simpler forms cast it in both views.
    const caster = new T.InstancedMesh(model.geometry, model.material, mesh.count);
    caster.instanceMatrix.array.set(mesh.instanceMatrix.array);
    caster.layers.set(CASTER);
    caster.castShadow = true;
    caster.name = name + '-shadow';
    mesh.parent.add(caster);
    mesh.castShadow = false;
  }
  const margin = mesh.castShadow ? 2.5 : 0.22;
  const src = mesh.instanceMatrix.array.slice(), near = batch(mesh, src);
  const low = model?.geometry ?? (!mesh.castShadow && mesh.count > 12 && distantModel(geometry));
  const range = model?.range ?? 1;
  let far;
  if (low) {
    const copy = new T.InstancedMesh(low, model?.material ?? mesh.material, mesh.count);
    copy.castShadow = mesh.castShadow;
    copy.name = name + '-far';
    copy.receiveShadow = mesh.receiveShadow;
    mesh.parent.add(copy);
    far = batch(copy, src);
  }
  const volumes = Array.from({ length: mesh.count }, (_, i) => {
    mesh.getMatrixAt(i, matrix);
    const sphere = geometry.boundingSphere.clone().applyMatrix4(matrix);
    // Stair bridges bend with the floor, up to half a metre per metre.
    if (name.endsWith('Bridge') || name.endsWith('Rail')) sphere.radius *= 1.15;
    sphere.radius += margin;
    return { sphere, scale: Math.max(1, matrix.getMaxScaleOnAxis()), far: false };
  });
  return (offset, position, limit, all) => {
    const whole = all && (!model || mesh.castShadow);
    instance: for (let i = 0; i < volumes.length; i++) {
      const item = volumes[i];
      bound.copy(item.sphere);
      const c = bound.center;
      c.y += height(c.x, c.z) - offset;
      // These centres are already lifted. The general sphere test in
      // lift.js would move them up a second time on the high balconies.
      if (!whole) for (const plane of eye.planes)
        if (plane.distanceToPoint(c) < -bound.radius) continue instance;
      if (far) {
        const distance = position.distanceTo(c);
        if (model?.end && distance > model.end + bound.radius) continue;
        item.far = distance > limit * item.scale * range + (item.far ? -2 : 2);
      }
      (item.far ? far : near).add(i);
    }
    near.finish();
    far?.finish();
  };
}

export function nightVisibility() {
  const batches = [];
  return {
    track(group, model) {
      for (const m of [...group.children]) batches.push(visibleInstances(m, group.name, model));
    },
    // all: everything is wanted once, seen or not, for the shadows of the whole level
    prepare(camera, all = false) {
      camera.updateMatrixWorld();
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      eye.setFromProjectionMatrix(matrix);
      const offset = level(), limit = detailDistance(camera);
      for (const draw of batches) draw(offset, camera.position, limit, all);
    },
  };
}
