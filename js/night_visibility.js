// Keep one draw per mesh part. A long rail can wind around five islands,
// so a single bounding sphere is a poor test for which bays to submit.
import { T } from './gfx.js';
import { height, level } from './lift.js';

const matrix = new T.Matrix4(), eye = new T.Frustum(), bound = new T.Sphere();
const small = /(?:Rail|Bridge|Apron|Newel|Anchor|Cascade|Balcony|Flowers|Tools|Folio|Tapers|Remains|Shard|Wreck)$/;

function visibleInstances(mesh, name) {
  const geometry = mesh.geometry;
  if (!geometry.boundingSphere) geometry.computeBoundingSphere();
  // The walls already cast the shadow of their own sides. A second
  // full-resolution pass for the trim on those walls adds little.
  if (small.test(name)) mesh.castShadow = false;
  const margin = mesh.castShadow ? 2.5 : 0.22;
  const src = mesh.instanceMatrix.array.slice(), seen = new Int32Array(mesh.count).fill(-1);
  const volumes = Array.from({ length: mesh.count }, (_, i) => {
    mesh.getMatrixAt(i, matrix);
    const sphere = geometry.boundingSphere.clone().applyMatrix4(matrix);
    // Stair bridges bend with the floor, up to half a metre per metre.
    if (name.endsWith('Bridge') || name.endsWith('Rail')) sphere.radius *= 1.15;
    sphere.radius += margin;
    return sphere;
  });
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.frustumCulled = false;
  return offset => {
    let n = 0, changed = false;
    for (let i = 0; i < volumes.length; i++) {
      bound.copy(volumes[i]);
      const c = bound.center;
      c.y += height(c.x, c.z) - offset;
      if (!eye.intersectsSphere(bound)) continue;
      if (seen[n] !== i) {
        seen[n] = i;
        mesh.instanceMatrix.array.set(src.subarray(i * 16, i * 16 + 16), n * 16);
        changed = true;
      }
      n++;
    }
    if (changed) mesh.instanceMatrix.needsUpdate = true;
    mesh.visible = (mesh.count = n) > 0;
  };
}

export function nightVisibility() {
  const batches = [];
  return {
    track(group) {
      for (const m of group.children) batches.push(visibleInstances(m, group.name));
    },
    prepare(camera) {
      camera.updateMatrixWorld();
      matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      eye.setFromProjectionMatrix(matrix);
      const offset = level();
      for (const draw of batches) draw(offset);
    },
  };
}
